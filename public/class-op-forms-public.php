<?php
/**
 * The public-facing functionality of the plugin.
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
    die;
}

class OP_Forms_Public {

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
     * Register the stylesheets for the public-facing side.
     */
    public function enqueue_styles() {
        wp_enqueue_style(
            $this->plugin_name,
            OP_FORMS_PLUGIN_URL . 'assets/css/op-forms-public.css',
            array(),
            $this->version,
            'all'
        );
    }

    /**
     * Register the JavaScript for the public-facing side.
     */
    public function enqueue_scripts() {
        wp_enqueue_script(
            $this->plugin_name,
            OP_FORMS_PLUGIN_URL . 'assets/js/op-forms-public.js',
            array( 'jquery' ),
            $this->version,
            true
        );

        // Localize script with AJAX URL
        wp_localize_script(
            $this->plugin_name,
            'opFormsAjax',
            array(
                'ajaxurl' => admin_url( 'admin-ajax.php' ),
                'nonce' => wp_create_nonce( 'op_forms_submit' )
            )
        );
    }

    /**
     * Render the form shortcode.
     *
     * @param array $atts Shortcode attributes.
     * @return string HTML output.
     */
    public function render_form_shortcode( $atts ) {
        $atts = shortcode_atts(
            array(
                'id' => 0,
            ),
            $atts,
            'op_form'
        );

        $form_id = intval( $atts['id'] );

        if ( $form_id <= 0 ) {
            return '<div class="op-form-error">Invalid form ID.</div>';
        }

        $form = get_post( $form_id );

        if ( ! $form || $form->post_type !== 'op_form' || $form->post_status !== 'publish' ) {
            return '<div class="op-form-error">Form not found or not published.</div>';
        }

        $config = get_post_meta( $form_id, '_op_form_config', true );

        if ( empty( $config ) ) {
            return '<div class="op-form-error">Form configuration is missing.</div>';
        }

        // Validate and ensure config is properly formatted JSON string
        // If it's already an array/object, encode it
        if ( is_array( $config ) || is_object( $config ) ) {
            $config_json = wp_json_encode( $config );
        } else {
            // It's already a string, validate it's proper JSON
            $test_decode = json_decode( $config );
            if ( json_last_error() !== JSON_ERROR_NONE ) {
                return '<div class="op-form-error">Form configuration is corrupted.</div>';
            }
            $config_json = $config;
        }

        // Force enqueue scripts and styles
        wp_enqueue_style(
            $this->plugin_name,
            OP_FORMS_PLUGIN_URL . 'assets/css/op-forms-public.css',
            array(),
            $this->version,
            'all'
        );

        wp_enqueue_script(
            $this->plugin_name,
            OP_FORMS_PLUGIN_URL . 'assets/js/op-forms-public.js',
            array( 'jquery' ),
            $this->version,
            true
        );

        wp_localize_script(
            $this->plugin_name,
            'opFormsAjax',
            array(
                'ajaxurl' => admin_url( 'admin-ajax.php' ),
                'nonce' => wp_create_nonce( 'op_forms_submit' )
            )
        );

        ob_start();
        ?>
        <div class="op-form-wrapper"
             data-form-id="<?php echo esc_attr( $form_id ); ?>"
             data-form-config="<?php echo esc_attr( $config_json ); ?>">
            <div class="op-form-container">
                <div class="op-form-progress">
                    <span class="op-form-progress-text"></span>
                </div>
                <div class="op-form-content">
                    <!-- JavaScript will render the questions here -->
                </div>
            </div>
        </div>
        <?php
        return ob_get_clean();
    }

    /**
     * Handle full-page form template.
     * Access via: yoursite.com/?op_form_page=1&form_id=123
     */
    public function handle_full_page_template() {
        if ( isset( $_GET['op_form_page'] ) && $_GET['op_form_page'] == '1' ) {
            $template = OP_FORMS_PLUGIN_DIR . 'templates/full-page-form.php';
            if ( file_exists( $template ) ) {
                include $template;
                exit;
            }
        }
    }
}
