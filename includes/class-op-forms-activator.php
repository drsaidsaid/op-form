<?php
/**
 * Fired during plugin activation.
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
    die;
}

class OP_Forms_Activator {

    /**
     * Activation tasks.
     */
    public static function activate() {
        // Flush rewrite rules for custom post types
        flush_rewrite_rules();
    }
}
