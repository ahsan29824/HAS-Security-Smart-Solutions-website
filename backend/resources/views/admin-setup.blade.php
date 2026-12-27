<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Set your admin password</title>
    <style>
        body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #071226; font: 16px/1.5 system-ui, sans-serif; color: #071226; }
        main { box-sizing: border-box; width: min(26rem, calc(100vw - 2rem)); padding: 2rem; border-radius: 1rem; background: #fff; }
        h1 { margin: 0 0 .5rem; font-size: 1.5rem; }
        label { display: block; margin-top: 1rem; font-weight: 600; }
        input { box-sizing: border-box; width: 100%; margin-top: .25rem; padding: .75rem; border: 1px solid #8791a3; border-radius: .5rem; font: inherit; }
        input[readonly] { background: #f1f3f6; }
        button { width: 100%; margin-top: 1.5rem; padding: .85rem; border: 0; border-radius: .5rem; background: #f5c542; font: inherit; font-weight: 600; cursor: pointer; }
        .error { color: #b42318; }
    </style>
</head>
<body>
<main>
    <h1>Set your admin password</h1>
    <p>Use at least 10 characters. This page works only once.</p>
    @if ($errors->any())<p class="error" role="alert">{{ $errors->first() }}</p>@endif
    <form method="post">
        @csrf
        <label>Email<input type="email" value="{{ $email }}" autocomplete="username" readonly></label>
        <label>Password<input type="password" name="password" minlength="10" maxlength="72" autocomplete="new-password" required autofocus></label>
        <label>Password again<input type="password" name="password_confirmation" minlength="10" maxlength="72" autocomplete="new-password" required></label>
        <button>Save password</button>
    </form>
</main>
</body>
</html>
