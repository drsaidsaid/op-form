<?php
/**
 * Handle AJAX requests for form submissions.
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
    die;
}

class OP_Forms_Ajax {

    /**
     * Handle form submission.
     */
    public function handle_submission() {
        // Verify nonce
        if ( ! isset( $_POST['nonce'] ) || ! wp_verify_nonce( $_POST['nonce'], 'op_forms_submit' ) ) {
            wp_send_json_error( array( 'message' => 'Invalid security token.' ) );
        }

        // Rate limiting check
        if ( ! $this->check_rate_limit() ) {
            wp_send_json_error( array( 'message' => 'Too many submissions. Please try again later.' ) );
        }

        // Get form ID
        $form_id = isset( $_POST['formId'] ) ? intval( $_POST['formId'] ) : 0;

        if ( $form_id <= 0 ) {
            wp_send_json_error( array( 'message' => 'Invalid form ID.' ) );
        }

        // Verify form exists and is published
        $form = get_post( $form_id );
        if ( ! $form || $form->post_type !== 'op_form' || $form->post_status !== 'publish' ) {
            wp_send_json_error( array( 'message' => 'Form not found.' ) );
        }

        // Get and validate answers
        $answers_json = isset( $_POST['answers'] ) ? stripslashes( $_POST['answers'] ) : '{}';
        $answers = json_decode( $answers_json, true );

        if ( empty( $answers ) || ! is_array( $answers ) || json_last_error() !== JSON_ERROR_NONE ) {
            wp_send_json_error( array( 'message' => 'Invalid answers data.' ) );
        }

        // Sanitize all answers recursively
        $sanitized_answers = $this->sanitize_answers( $answers );

        // Get and sanitize segment
        $segment = isset( $_POST['segment'] ) ? sanitize_text_field( $_POST['segment'] ) : '';

        // Extract useful fields
        $full_name = $this->extract_field( $sanitized_answers, array( 'name', 'full_name', 'jina' ) );
        $phone = $this->extract_field( $sanitized_answers, array( 'phone', 'simu', 'tel', 'mobile' ) );

        // Sanitize extracted fields
        $full_name = sanitize_text_field( $full_name );
        $phone = sanitize_text_field( $phone );

        // Create lead post
        $lead_title = $full_name ? $full_name : 'Lead from Form #' . $form_id;

        $lead_id = wp_insert_post( array(
            'post_type'   => 'op_form_lead',
            'post_title'  => sanitize_text_field( $lead_title ),
            'post_status' => 'publish',
            'post_author' => 1,
        ) );

        if ( is_wp_error( $lead_id ) ) {
            wp_send_json_error( array( 'message' => 'Failed to create lead.' ) );
        }

        // Save meta data with sanitized values
        update_post_meta( $lead_id, '_op_form_id', $form_id );
        update_post_meta( $lead_id, '_op_answers', wp_json_encode( $sanitized_answers ) );
        update_post_meta( $lead_id, '_op_segment', $segment );
        update_post_meta( $lead_id, '_op_phone', $phone );

        // Send email notification
        $this->send_notification( $form_id, $lead_id, $sanitized_answers, $segment, $full_name, $phone );

        // Return success
        wp_send_json_success( array( 'message' => 'Submitted successfully.' ) );
    }

    /**
     * Check rate limit for form submissions.
     * Limits to 5 submissions per IP per hour.
     *
     * @return bool True if within rate limit, false otherwise.
     */
    private function check_rate_limit() {
        $ip = $this->get_client_ip();
        $transient_key = 'op_forms_rate_' . md5( $ip );
        $submissions = get_transient( $transient_key );

        if ( false === $submissions ) {
            $submissions = 1;
            set_transient( $transient_key, $submissions, HOUR_IN_SECONDS );
            return true;
        }

        if ( $submissions >= 5 ) {
            return false;
        }

        set_transient( $transient_key, $submissions + 1, HOUR_IN_SECONDS );
        return true;
    }

    /**
     * Get client IP address.
     *
     * @return string IP address.
     */
    private function get_client_ip() {
        $ip = '';

        if ( ! empty( $_SERVER['HTTP_CLIENT_IP'] ) ) {
            $ip = $_SERVER['HTTP_CLIENT_IP'];
        } elseif ( ! empty( $_SERVER['HTTP_X_FORWARDED_FOR'] ) ) {
            $ip = $_SERVER['HTTP_X_FORWARDED_FOR'];
        } else {
            $ip = $_SERVER['REMOTE_ADDR'];
        }

        return sanitize_text_field( $ip );
    }

    /**
     * Recursively sanitize answers array.
     *
     * @param mixed $data Data to sanitize.
     * @return mixed Sanitized data.
     */
    private function sanitize_answers( $data ) {
        if ( is_array( $data ) ) {
            $sanitized = array();
            foreach ( $data as $key => $value ) {
                $sanitized[ sanitize_text_field( $key ) ] = $this->sanitize_answers( $value );
            }
            return $sanitized;
        }

        return sanitize_textarea_field( $data );
    }

    /**
     * Extract field value from answers by searching question IDs.
     *
     * @param array $answers All answers.
     * @param array $keywords Keywords to search for in question IDs.
     * @return string Extracted value or empty string.
     */
    private function extract_field( $answers, $keywords ) {
        foreach ( $answers as $question_id => $value ) {
            $question_id_lower = strtolower( $question_id );

            foreach ( $keywords as $keyword ) {
                if ( strpos( $question_id_lower, strtolower( $keyword ) ) !== false ) {
                    // Return the value (could be string or array)
                    if ( is_array( $value ) ) {
                        return implode( ', ', $value );
                    }
                    return $value;
                }
            }
        }

        return '';
    }

    /**
     * Send email notification.
     *
     * @param int    $form_id    Form ID.
     * @param int    $lead_id    Lead ID.
     * @param array  $answers    Answers array (already sanitized).
     * @param string $segment    Segment ID.
     * @param string $full_name  Extracted full name.
     * @param string $phone      Extracted phone.
     */
    private function send_notification( $form_id, $lead_id, $answers, $segment, $full_name, $phone ) {
        // Get form settings
        $settings = get_post_meta( $form_id, '_op_form_settings', true );

        if ( empty( $settings ) ) {
            $notify_email = get_option( 'admin_email' );
        } else {
            $settings = json_decode( $settings, true );
            $notify_email = isset( $settings['notify_email'] ) ? $settings['notify_email'] : get_option( 'admin_email' );
        }

        // Validate and sanitize email address
        $notify_email = sanitize_email( $notify_email );
        if ( ! is_email( $notify_email ) ) {
            $notify_email = get_option( 'admin_email' );
        }

        // Build subject (prevent email header injection)
        $subject = 'New lead from OP Form #' . intval( $form_id );
        if ( ! empty( $segment ) ) {
            $subject .= ' [' . sanitize_text_field( $segment ) . ']';
        }
        // Remove any newlines from subject to prevent header injection
        $subject = str_replace( array( "\r", "\n", "%0a", "%0d" ), '', $subject );

        // Build message body
        $form = get_post( $form_id );
        $form_title = $form ? sanitize_text_field( $form->post_title ) : 'Form #' . intval( $form_id );

        $message = "You have received a new lead submission.\n\n";
        $message .= "Form: " . $form_title . " (#" . intval( $form_id ) . ")\n";
        $message .= "Lead ID: #" . intval( $lead_id ) . "\n";
        $message .= "Segment: " . ( ! empty( $segment ) ? sanitize_text_field( $segment ) : 'None' ) . "\n\n";

        if ( ! empty( $full_name ) ) {
            $message .= "Name: " . sanitize_text_field( $full_name ) . "\n";
        }

        if ( ! empty( $phone ) ) {
            $message .= "Phone: " . sanitize_text_field( $phone ) . "\n";
        }

        $message .= "\n--- Answers ---\n\n";

        foreach ( $answers as $question_id => $value ) {
            $safe_question_id = sanitize_text_field( $question_id );
            if ( is_array( $value ) ) {
                $safe_values = array_map( 'sanitize_text_field', $value );
                $message .= $safe_question_id . ": " . implode( ', ', $safe_values ) . "\n";
            } else {
                $message .= $safe_question_id . ": " . sanitize_text_field( $value ) . "\n";
            }
        }

        $message .= "\n---\n";
        $message .= "View lead in admin: " . esc_url_raw( admin_url( 'post.php?post=' . $lead_id . '&action=edit' ) ) . "\n";

        // Send email
        wp_mail(
            $notify_email,
            $subject,
            $message,
            array( 'Content-Type: text/plain; charset=UTF-8' )
        );
    }
}
