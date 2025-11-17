<?php
/**
 * Register custom post types for OP Forms.
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
    die;
}

class OP_Forms_Post_Types {

    /**
     * Register the custom post types.
     */
    public function register_post_types() {
        $this->register_form_post_type();
        $this->register_lead_post_type();
    }

    /**
     * Register the Form custom post type.
     */
    private function register_form_post_type() {
        $labels = array(
            'name'                  => _x( 'OP Forms', 'Post Type General Name', 'op-forms' ),
            'singular_name'         => _x( 'Form', 'Post Type Singular Name', 'op-forms' ),
            'menu_name'             => __( 'OP Forms', 'op-forms' ),
            'name_admin_bar'        => __( 'Form', 'op-forms' ),
            'archives'              => __( 'Form Archives', 'op-forms' ),
            'attributes'            => __( 'Form Attributes', 'op-forms' ),
            'parent_item_colon'     => __( 'Parent Form:', 'op-forms' ),
            'all_items'             => __( 'All Forms', 'op-forms' ),
            'add_new_item'          => __( 'Add New Form', 'op-forms' ),
            'add_new'               => __( 'Add New', 'op-forms' ),
            'new_item'              => __( 'New Form', 'op-forms' ),
            'edit_item'             => __( 'Edit Form', 'op-forms' ),
            'update_item'           => __( 'Update Form', 'op-forms' ),
            'view_item'             => __( 'View Form', 'op-forms' ),
            'view_items'            => __( 'View Forms', 'op-forms' ),
            'search_items'          => __( 'Search Form', 'op-forms' ),
            'not_found'             => __( 'Not found', 'op-forms' ),
            'not_found_in_trash'    => __( 'Not found in Trash', 'op-forms' ),
        );

        $args = array(
            'label'                 => __( 'Form', 'op-forms' ),
            'description'           => __( 'Multi-step forms with conditional logic', 'op-forms' ),
            'labels'                => $labels,
            'supports'              => array( 'title' ),
            'hierarchical'          => false,
            'public'                => false,
            'show_ui'               => true,
            'show_in_menu'          => true,
            'menu_position'         => 25,
            'menu_icon'             => 'dashicons-feedback',
            'show_in_admin_bar'     => true,
            'show_in_nav_menus'     => false,
            'can_export'            => true,
            'has_archive'           => false,
            'exclude_from_search'   => true,
            'publicly_queryable'    => false,
            'capability_type'       => 'post',
            'show_in_rest'          => false,
        );

        register_post_type( 'op_form', $args );
    }

    /**
     * Register the Lead custom post type.
     */
    private function register_lead_post_type() {
        $labels = array(
            'name'                  => _x( 'OP Leads', 'Post Type General Name', 'op-forms' ),
            'singular_name'         => _x( 'Lead', 'Post Type Singular Name', 'op-forms' ),
            'menu_name'             => __( 'OP Leads', 'op-forms' ),
            'name_admin_bar'        => __( 'Lead', 'op-forms' ),
            'archives'              => __( 'Lead Archives', 'op-forms' ),
            'attributes'            => __( 'Lead Attributes', 'op-forms' ),
            'parent_item_colon'     => __( 'Parent Lead:', 'op-forms' ),
            'all_items'             => __( 'All Leads', 'op-forms' ),
            'add_new_item'          => __( 'Add New Lead', 'op-forms' ),
            'add_new'               => __( 'Add New', 'op-forms' ),
            'new_item'              => __( 'New Lead', 'op-forms' ),
            'edit_item'             => __( 'View Lead', 'op-forms' ),
            'update_item'           => __( 'Update Lead', 'op-forms' ),
            'view_item'             => __( 'View Lead', 'op-forms' ),
            'view_items'            => __( 'View Leads', 'op-forms' ),
            'search_items'          => __( 'Search Lead', 'op-forms' ),
            'not_found'             => __( 'Not found', 'op-forms' ),
            'not_found_in_trash'    => __( 'Not found in Trash', 'op-forms' ),
        );

        $args = array(
            'label'                 => __( 'Lead', 'op-forms' ),
            'description'           => __( 'Form submission leads', 'op-forms' ),
            'labels'                => $labels,
            'supports'              => array( 'title' ),
            'hierarchical'          => false,
            'public'                => false,
            'show_ui'               => true,
            'show_in_menu'          => true,
            'menu_position'         => 26,
            'menu_icon'             => 'dashicons-groups',
            'show_in_admin_bar'     => false,
            'show_in_nav_menus'     => false,
            'can_export'            => true,
            'has_archive'           => false,
            'exclude_from_search'   => true,
            'publicly_queryable'    => false,
            'capability_type'       => 'post',
            'show_in_rest'          => false,
            'capabilities'          => array(
                'create_posts' => false,
            ),
            'map_meta_cap'          => true,
        );

        register_post_type( 'op_form_lead', $args );
    }
}
