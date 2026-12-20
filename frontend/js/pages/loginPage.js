function showLoginPage() {
    var notice = sessionStorage.getItem('notice');
    if (notice) {
        showAlert('form-success', notice);
        sessionStorage.removeItem('notice');
    }

    document.getElementById('login-form').addEventListener('submit', function (event) {
        event.preventDefault();
        showAlert('form-error', '');
        var email = fieldValue('email');
        var password = document.getElementById('password').value;
        var message = requiredMessage({ email: email, password: password }, ['email', 'password']);
        if (!message) {
            message = emailMessage(email);
        }
        if (!message) {
            message = passwordMessage(password);
        }
        if (message) {
            showAlert('form-error', message);
            return;
        }

        AuthService.login(email, password).then(function () {
            window.location.hash = '#/catalog';
        }).catch(function (error) {
            showAlert('form-error', error.message);
        });
    });
}
