<?php
/**
 * Fired during plugin deactivation.
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
    die;
}

class OP_Forms_Deactivator {

    /**
     * Deactivation tasks.
     */
    public static function deactivate() {
        // Flush rewrite rules
        flush_rewrite_rules();
    }
}
