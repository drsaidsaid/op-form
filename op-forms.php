<?php
/**
 * Plugin Name: OP Forms
 * Plugin URI: https://example.com/op-forms
 * Description: Typeform-style, one-question-per-page form builder with segmentation and conditional logic
 * Version: 2.2.8
 * Author: Dr. Said
 * Author URI: https://example.com
 * License: GPL-2.0+
 * License URI: http://www.gnu.org/licenses/gpl-2.0.txt
 * Text Domain: op-forms
 * Domain Path: /languages
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
    die;
}

/**
 * Current plugin version.
 */
define( 'OP_FORMS_VERSION', '2.2.8' );
define( 'OP_FORMS_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'OP_FORMS_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

/**
 * The code that runs during plugin activation.
 */
function activate_op_forms() {
    require_once OP_FORMS_PLUGIN_DIR . 'includes/class-op-forms-activator.php';
    OP_Forms_Activator::activate();
}

/**
 * The code that runs during plugin deactivation.
 */
function deactivate_op_forms() {
    require_once OP_FORMS_PLUGIN_DIR . 'includes/class-op-forms-deactivator.php';
    OP_Forms_Deactivator::deactivate();
}

register_activation_hook( __FILE__, 'activate_op_forms' );
register_deactivation_hook( __FILE__, 'deactivate_op_forms' );

/**
 * The core plugin class.
 */
require OP_FORMS_PLUGIN_DIR . 'includes/class-op-forms.php';

/**
 * Begins execution of the plugin.
 */
function run_op_forms() {
    $plugin = new OP_Forms();
    $plugin->run();
}
run_op_forms();
