<?php
/**
 * The core plugin class.
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
    die;
}

class OP_Forms {

    /**
     * The loader that's responsible for maintaining and registering all hooks.
     */
    protected $loader;

    /**
     * The unique identifier of this plugin.
     */
    protected $plugin_name;

    /**
     * The current version of the plugin.
     */
    protected $version;

    /**
     * Define the core functionality of the plugin.
     */
    public function __construct() {
        $this->version = OP_FORMS_VERSION;
        $this->plugin_name = 'op-forms';

        $this->load_dependencies();
        $this->define_admin_hooks();
        $this->define_public_hooks();
    }

    /**
     * Load the required dependencies for this plugin.
     */
    private function load_dependencies() {
        // Core loader
        require_once OP_FORMS_PLUGIN_DIR . 'includes/class-op-forms-loader.php';

        // Custom post types
        require_once OP_FORMS_PLUGIN_DIR . 'includes/class-op-forms-post-types.php';

        // Admin functionality
        require_once OP_FORMS_PLUGIN_DIR . 'admin/class-op-forms-admin.php';

        // Public-facing functionality
        require_once OP_FORMS_PLUGIN_DIR . 'public/class-op-forms-public.php';

        // AJAX handler
        require_once OP_FORMS_PLUGIN_DIR . 'includes/class-op-forms-ajax.php';

        $this->loader = new OP_Forms_Loader();
    }

    /**
     * Register all hooks related to the admin area.
     */
    private function define_admin_hooks() {
        $plugin_admin = new OP_Forms_Admin( $this->get_plugin_name(), $this->get_version() );

        $this->loader->add_action( 'admin_enqueue_scripts', $plugin_admin, 'enqueue_styles' );
        $this->loader->add_action( 'admin_enqueue_scripts', $plugin_admin, 'enqueue_scripts' );
        $this->loader->add_action( 'add_meta_boxes', $plugin_admin, 'add_meta_boxes' );
        $this->loader->add_action( 'save_post', $plugin_admin, 'save_meta_boxes' );
        $this->loader->add_filter( 'manage_op_form_lead_posts_columns', $plugin_admin, 'set_lead_columns' );
        $this->loader->add_action( 'manage_op_form_lead_posts_custom_column', $plugin_admin, 'lead_column_content', 10, 2 );
    }

    /**
     * Register all hooks related to the public-facing functionality.
     */
    private function define_public_hooks() {
        $plugin_public = new OP_Forms_Public( $this->get_plugin_name(), $this->get_version() );

        $this->loader->add_action( 'wp_enqueue_scripts', $plugin_public, 'enqueue_styles' );
        $this->loader->add_action( 'wp_enqueue_scripts', $plugin_public, 'enqueue_scripts' );
        $this->loader->add_shortcode( 'op_form', $plugin_public, 'render_form_shortcode' );
        $this->loader->add_action( 'template_redirect', $plugin_public, 'handle_full_page_template' );

        // Register custom post types
        $post_types = new OP_Forms_Post_Types();
        $this->loader->add_action( 'init', $post_types, 'register_post_types' );

        // AJAX handlers
        $ajax_handler = new OP_Forms_Ajax();
        $this->loader->add_action( 'wp_ajax_op_forms_submit', $ajax_handler, 'handle_submission' );
        $this->loader->add_action( 'wp_ajax_nopriv_op_forms_submit', $ajax_handler, 'handle_submission' );
    }

    /**
     * Run the loader to execute all of the hooks with WordPress.
     */
    public function run() {
        $this->loader->run();
    }

    /**
     * The name of the plugin.
     */
    public function get_plugin_name() {
        return $this->plugin_name;
    }

    /**
     * The reference to the class that orchestrates the hooks.
     */
    public function get_loader() {
        return $this->loader;
    }

    /**
     * Retrieve the version number of the plugin.
     */
    public function get_version() {
        return $this->version;
    }
}
