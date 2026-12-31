<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <style>
            html {
                background-color: #FFF8F4;
                color: #231A14;
            }
        </style>

        <link rel="icon" href="/favicon.png?v=3" type="image/png">
        <link rel="shortcut icon" href="/favicon.png?v=3" type="image/png">
        <link rel="apple-touch-icon" href="/favicon.png?v=3">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>Titimangsa Coffee</title>
        </x-inertia::head>
    </head>
    <body class="bg-background font-sans text-foreground antialiased">
        <x-inertia::app />
    </body>
</html>
