<?php

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_filter([

        env('APP_URL'),

        env('FRONTEND_URL'),

        env('APP_ENV') === 'local'
            ? 'http://127.0.0.1:5501'
            : null,

        env('APP_ENV') === 'local'
            ? 'http://127.0.0.1:5500'
            : null,

    ])),

    'allowed_origins_patterns' => [],

    'allowed_headers' => [
        'Accept',
        'Content-Type',
        'X-Requested-With'
    ],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,

];