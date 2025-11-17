<?php
/**
 * The admin-specific functionality of the plugin.
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
    die;
}

class OP_Forms_Admin {

    /**
     * The ID of this plugin.
     */
    private $plugin_name;

    /**
     * The version of this plugin.
     */
    private $version;

    /**
     * Initialize the class and set its properties.
     */
    public function __construct( $plugin_name, $version ) {
        $this->plugin_name = $plugin_name;
        $this->version = $version;
    }

    /**
     * Register the stylesheets for the admin area.
     */
    public function enqueue_styles() {
        $screen = get_current_screen();
        if ( $screen && $screen->post_type === 'op_form' ) {
            wp_enqueue_style(
                $this->plugin_name . '-admin-wysiwyg',
                OP_FORMS_PLUGIN_URL . 'assets/css/op-forms-admin-wysiwyg.css',
                array(),
                $this->version,
                'all'
            );
        }
    }

    /**
     * Register the JavaScript for the admin area.
     */
    public function enqueue_scripts() {
        $screen = get_current_screen();
        if ( $screen && $screen->post_type === 'op_form' ) {
            // Enqueue Sortable.js for drag-drop
            wp_enqueue_script(
                'sortablejs',
                OP_FORMS_PLUGIN_URL . 'assets/js/sortable.min.js',
                array(),
                '1.15.6',
                true
            );

            // Enqueue WYSIWYG admin script
            wp_enqueue_script(
                $this->plugin_name . '-admin-wysiwyg',
                OP_FORMS_PLUGIN_URL . 'assets/js/op-forms-admin-wysiwyg.js',
                array( 'jquery', 'sortablejs' ),
                $this->version,
                true
            );
        }
    }

    /**
     * Add meta boxes for the form builder.
     */
    public function add_meta_boxes() {
        // Form Builder meta box
        add_meta_box(
            'op_form_builder',
            __( 'Form Builder', 'op-forms' ),
            array( $this, 'render_form_builder_meta_box' ),
            'op_form',
            'normal',
            'high'
        );

        // Form Settings meta box
        add_meta_box(
            'op_form_settings',
            __( 'Form Settings', 'op-forms' ),
            array( $this, 'render_form_settings_meta_box' ),
            'op_form',
            'side',
            'default'
        );

        // Shortcode meta box
        add_meta_box(
            'op_form_shortcode',
            __( 'Shortcode', 'op-forms' ),
            array( $this, 'render_shortcode_meta_box' ),
            'op_form',
            'side',
            'default'
        );

        // Lead details meta box
        add_meta_box(
            'op_lead_details',
            __( 'Lead Details', 'op-forms' ),
            array( $this, 'render_lead_details_meta_box' ),
            'op_form_lead',
            'normal',
            'high'
        );
    }

    /**
     * Render the Form Builder meta box.
     */
    public function render_form_builder_meta_box( $post ) {
        wp_nonce_field( 'op_forms_save_meta', 'op_forms_meta_nonce' );

        $config = get_post_meta( $post->ID, '_op_form_config', true );

        // Default config structure
        if ( empty( $config ) ) {
            $config = array(
                'questions' => array(),
                'segmentsEnabled' => false,
                'segments' => array()
            );
        } else {
            $config = json_decode( $config, true );
        }

        ?>
        <div id="op-form-builder-app">
            <input type="hidden"
                   name="op_form_config"
                   id="op-form-config-input"
                   value="<?php echo esc_attr( json_encode( $config ) ); ?>" />

            <div class="op-wysiwyg-wrapper">
                <!-- Left Panel: Form Elements -->
                <div class="op-wysiwyg-left">
                    <div class="op-wysiwyg-header">
                        <h3><?php _e( 'Form Elements', 'op-forms' ); ?></h3>
                    </div>

                    <div class="op-elements-list">
                        <div class="op-element-category">
                            <h4><?php _e( 'Basic', 'op-forms' ); ?></h4>
                            <div class="op-element-item" data-type="text" draggable="true">
                                <span class="dashicons dashicons-edit"></span>
                                <span><?php _e( 'Text', 'op-forms' ); ?></span>
                            </div>
                            <div class="op-element-item" data-type="textarea" draggable="true">
                                <span class="dashicons dashicons-text"></span>
                                <span><?php _e( 'Long Text', 'op-forms' ); ?></span>
                            </div>
                            <div class="op-element-item" data-type="email" draggable="true">
                                <span class="dashicons dashicons-email"></span>
                                <span><?php _e( 'Email', 'op-forms' ); ?></span>
                            </div>
                            <div class="op-element-item" data-type="phone" draggable="true">
                                <span class="dashicons dashicons-phone"></span>
                                <span><?php _e( 'Phone', 'op-forms' ); ?></span>
                            </div>
                            <div class="op-element-item" data-type="number" draggable="true">
                                <span class="dashicons dashicons-calculator"></span>
                                <span><?php _e( 'Number', 'op-forms' ); ?></span>
                            </div>
                            <div class="op-element-item" data-type="radio" draggable="true">
                                <span class="dashicons dashicons-marker"></span>
                                <span><?php _e( 'Single Choice', 'op-forms' ); ?></span>
                            </div>
                            <div class="op-element-item" data-type="checkbox" draggable="true">
                                <span class="dashicons dashicons-yes"></span>
                                <span><?php _e( 'Multiple Choice', 'op-forms' ); ?></span>
                            </div>
                            <div class="op-element-item" data-type="select" draggable="true">
                                <span class="dashicons dashicons-menu"></span>
                                <span><?php _e( 'Dropdown', 'op-forms' ); ?></span>
                            </div>
                        </div>
                    </div>

                    <div style="margin-top: 30px; padding: 20px; border-top: 1px solid #ddd;">
                        <label style="display: block; margin-bottom: 10px;">
                            <input type="checkbox" id="op-segments-enabled" />
                            <strong><?php _e( 'Enable Segmentation', 'op-forms' ); ?></strong>
                        </label>
                        <div id="op-segments-wrapper" style="display: none;">
                            <p class="description"><?php _e( 'Segmentation settings moved to separate meta box below.', 'op-forms' ); ?></p>
                        </div>
                    </div>
                </div>

                <!-- Right Panel: Form Builder -->
                <div class="op-wysiwyg-right">
                    <div class="op-wysiwyg-header">
                        <h3><?php _e( 'Form Builder', 'op-forms' ); ?></h3>
                        <a href="<?php echo esc_url( add_query_arg( array( 'op_form_page' => '1', 'form_id' => $post->ID ), home_url() ) ); ?>"
                           target="_blank" class="button"><?php _e( 'Preview Form', 'op-forms' ); ?></a>
                    </div>

                    <div id="op-questions-builder" class="op-questions-builder">
                        <div class="op-builder-empty-state">
                            <span class="dashicons dashicons-arrow-left-alt"></span>
                            <p><?php _e( 'Drag form elements here to build your form', 'op-forms' ); ?></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <?php
    }

    /**
     * Render the Form Settings meta box.
     */
    public function render_form_settings_meta_box( $post ) {
        $settings = get_post_meta( $post->ID, '_op_form_settings', true );

        if ( empty( $settings ) ) {
            $settings = array(
                'notify_email' => get_option( 'admin_email' ),
                'segmentation_enabled' => false
            );
        } else {
            $settings = json_decode( $settings, true );
        }

        ?>
        <div class="op-form-settings">
            <p>
                <label for="op_notify_email">
                    <strong><?php _e( 'Notification Email', 'op-forms' ); ?></strong>
                </label>
                <input type="email"
                       id="op_notify_email"
                       name="op_notify_email"
                       value="<?php echo esc_attr( $settings['notify_email'] ); ?>"
                       class="widefat" />
                <span class="description">
                    <?php _e( 'Email address to receive lead notifications', 'op-forms' ); ?>
                </span>
            </p>
        </div>
        <?php
    }

    /**
     * Render the Shortcode meta box.
     */
    public function render_shortcode_meta_box( $post ) {
        if ( $post->post_status === 'publish' ) {
            $full_page_url = home_url( '/?op_form_page=1&form_id=' . $post->ID );
            ?>
            <div style="margin-bottom: 20px;">
                <p>
                    <strong><?php _e( 'Shortcode (Embed in Page):', 'op-forms' ); ?></strong>
                </p>
                <input type="text"
                       value='[op_form id="<?php echo esc_attr( $post->ID ); ?>"]'
                       readonly
                       class="widefat"
                       onclick="this.select();"
                       style="margin-bottom: 5px;" />
                <p class="description">
                    <?php _e( 'Paste this into any page or post.', 'op-forms' ); ?>
                </p>
            </div>

            <div>
                <p>
                    <strong><?php _e( 'Full-Page URL:', 'op-forms' ); ?></strong>
                </p>
                <input type="text"
                       value='<?php echo esc_attr( $full_page_url ); ?>'
                       readonly
                       class="widefat"
                       onclick="this.select();"
                       style="margin-bottom: 5px;" />
                <p class="description">
                    <?php _e( 'Use this for a clean, full-page form experience.', 'op-forms' ); ?>
                    <a href="<?php echo esc_url( $full_page_url ); ?>" target="_blank"><?php _e( 'Preview', 'op-forms' ); ?></a>
                </p>
            </div>
            <?php
        } else {
            ?>
            <p><?php _e( 'Publish the form to get the shortcode and URL.', 'op-forms' ); ?></p>
            <?php
        }
    }

    /**
     * Render the Lead Details meta box.
     */
    public function render_lead_details_meta_box( $post ) {
        $form_id = get_post_meta( $post->ID, '_op_form_id', true );
        $answers = get_post_meta( $post->ID, '_op_answers', true );
        $segment = get_post_meta( $post->ID, '_op_segment', true );
        $phone = get_post_meta( $post->ID, '_op_phone', true );

        if ( $answers ) {
            $answers = json_decode( $answers, true );
        }

        ?>
        <div class="op-lead-details">
            <table class="widefat">
                <tbody>
                    <tr>
                        <td><strong><?php _e( 'Form', 'op-forms' ); ?></strong></td>
                        <td>
                            <?php
                            if ( $form_id ) {
                                $form = get_post( $form_id );
                                if ( $form ) {
                                    echo esc_html( $form->post_title ) . ' (#' . esc_html( $form_id ) . ')';
                                } else {
                                    echo '#' . esc_html( $form_id );
                                }
                            } else {
                                echo '—';
                            }
                            ?>
                        </td>
                    </tr>
                    <tr>
                        <td><strong><?php _e( 'Segment', 'op-forms' ); ?></strong></td>
                        <td><?php echo $segment ? esc_html( $segment ) : '—'; ?></td>
                    </tr>
                    <tr>
                        <td><strong><?php _e( 'Phone', 'op-forms' ); ?></strong></td>
                        <td><?php echo $phone ? esc_html( $phone ) : '—'; ?></td>
                    </tr>
                </tbody>
            </table>

            <?php if ( ! empty( $answers ) && is_array( $answers ) ) : ?>
                <h4 style="margin-top: 20px;"><?php _e( 'Answers', 'op-forms' ); ?></h4>
                <table class="widefat striped">
                    <thead>
                        <tr>
                            <th><?php _e( 'Question ID', 'op-forms' ); ?></th>
                            <th><?php _e( 'Answer', 'op-forms' ); ?></th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ( $answers as $question_id => $answer ) : ?>
                            <tr>
                                <td><code><?php echo esc_html( $question_id ); ?></code></td>
                                <td>
                                    <?php
                                    if ( is_array( $answer ) ) {
                                        echo esc_html( implode( ', ', $answer ) );
                                    } else {
                                        echo esc_html( $answer );
                                    }
                                    ?>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            <?php endif; ?>
        </div>
        <?php
    }

    /**
     * Save meta box data.
     */
    public function save_meta_boxes( $post_id ) {
        // Check nonce
        if ( ! isset( $_POST['op_forms_meta_nonce'] ) ||
             ! wp_verify_nonce( $_POST['op_forms_meta_nonce'], 'op_forms_save_meta' ) ) {
            return;
        }

        // Check autosave
        if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
            return;
        }

        // Check permissions
        if ( ! current_user_can( 'edit_post', $post_id ) ) {
            return;
        }

        // Check post type
        if ( get_post_type( $post_id ) !== 'op_form' ) {
            return;
        }

        // Save form config
        if ( isset( $_POST['op_form_config'] ) ) {
            $config = stripslashes( $_POST['op_form_config'] );
            // Validate JSON
            $decoded = json_decode( $config, true );
            if ( json_last_error() === JSON_ERROR_NONE ) {
                update_post_meta( $post_id, '_op_form_config', $config );
            }
        }

        // Save form settings
        $settings = array(
            'notify_email' => isset( $_POST['op_notify_email'] ) ?
                sanitize_email( $_POST['op_notify_email'] ) :
                get_option( 'admin_email' )
        );
        update_post_meta( $post_id, '_op_form_settings', json_encode( $settings ) );
    }

    /**
     * Set custom columns for leads list.
     */
    public function set_lead_columns( $columns ) {
        $new_columns = array();
        $new_columns['cb'] = $columns['cb'];
        $new_columns['title'] = __( 'Lead', 'op-forms' );
        $new_columns['form'] = __( 'Form', 'op-forms' );
        $new_columns['segment'] = __( 'Segment', 'op-forms' );
        $new_columns['phone'] = __( 'Phone', 'op-forms' );
        $new_columns['date'] = __( 'Date', 'op-forms' );

        return $new_columns;
    }

    /**
     * Display custom column content for leads.
     */
    public function lead_column_content( $column, $post_id ) {
        switch ( $column ) {
            case 'form':
                $form_id = get_post_meta( $post_id, '_op_form_id', true );
                if ( $form_id ) {
                    $form = get_post( $form_id );
                    if ( $form ) {
                        echo esc_html( $form->post_title );
                    } else {
                        echo '#' . esc_html( $form_id );
                    }
                } else {
                    echo '—';
                }
                break;

            case 'segment':
                $segment = get_post_meta( $post_id, '_op_segment', true );
                echo $segment ? esc_html( $segment ) : '—';
                break;

            case 'phone':
                $phone = get_post_meta( $post_id, '_op_phone', true );
                echo $phone ? esc_html( $phone ) : '—';
                break;
        }
    }
}
