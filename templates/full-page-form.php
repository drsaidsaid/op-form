<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo( 'charset' ); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?php echo esc_html( get_the_title() ); ?> - <?php bloginfo( 'name' ); ?></title>
    <?php wp_head(); ?>
    <style>
        /* Remove theme styling */
        body {
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen-Sans, Ubuntu, Cantarell, sans-serif;
        }
        .op-form-wrapper {
            margin: 0 !important;
            padding: 20px !important;
            width: 100%;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        /* Hide all theme elements */
        header, footer, .site-header, .site-footer, #header, #footer,
        nav, .navigation, aside, .sidebar {
            display: none !important;
        }
    </style>
</head>
<body <?php body_class( 'op-form-full-page' ); ?>>
<?php
// Get form ID from URL parameter
$form_id = isset( $_GET['form_id'] ) ? intval( $_GET['form_id'] ) : 0;

if ( $form_id > 0 ) {
    echo do_shortcode( '[op_form id="' . $form_id . '"]' );
} else {
    echo '<div class="op-form-error">No form specified.</div>';
}
?>
<?php wp_footer(); ?>
</body>
</html>
