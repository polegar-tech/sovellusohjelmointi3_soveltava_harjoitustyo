<?php
/**
 * Plugin Name: Kumiankka Contact Form
 * Description: Show inquiry form (React widget). Use the shortcode [kumiankka_contact].
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

// Public URL of your Express API (step 9). Can also be set in wp-config.php.
if (!defined('KUMIANKKA_CONTACT_API')) {
    define('KUMIANKKA_CONTACT_API', 'https://api.kumiankka.com/api/contact');
}

add_shortcode('kumiankka_contact', function ($atts) {
    $atts = shortcode_atts(['lang' => 'fi', 'privacy' => ''], $atts, 'kumiankka_contact');

    $dir = plugin_dir_path(__FILE__) . 'assets/';
    $url = plugin_dir_url(__FILE__) . 'assets/';

    // filemtime() as version, so browsers fetch the new build after each deploy
    wp_enqueue_style('kumiankka-contact', $url . 'kumiankka-contact.css', [], (string) @filemtime($dir . 'kumiankka-contact.css'));
    wp_enqueue_script(
        'kumiankka-contact',
        $url . 'kumiankka-contact.js',
        [],
        (string) @filemtime($dir . 'kumiankka-contact.js'),
        ['strategy' => 'defer', 'in_footer' => true]
    );

    return sprintf(
        '<div data-kumiankka-contact data-api="%s" data-lang="%s" data-privacy="%s"></div>',
        esc_url(KUMIANKKA_CONTACT_API),
        esc_attr($atts['lang'] === 'en' ? 'en' : 'fi'),
        esc_url($atts['privacy'])
    );
});