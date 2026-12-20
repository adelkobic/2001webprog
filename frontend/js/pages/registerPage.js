function showRegisterPage() {
    document.getElementById('register-form').addEventListener('submit', function (event) {
        event.preventDefault();
        showAlert('form-error', '');
        var data = {
            first_name: fieldValue('first_name'),
            last_name: fieldValue('last_name'),
            email: fieldValue('email'),
            phone: fieldValue('phone'),
            password: document.getElementById('password').value
        };
        var message = requiredMessage(data, ['first_name', 'last_name', 'email', 'phone', 'password']);
        if (!message) {
            message = textMessage(data.first_name, 'First name', 100);
        }
        if (!message) {
            message = textMessage(data.last_name, 'Last name', 100);
        }
        if (!message) {
            message = emailMessage(data.email);
        }
        if (!message) {
            message = phoneMessage(data.phone);
        }
        if (!message) {
            message = passwordMessage(data.password);
        }
        if (message) {
            showAlert('form-error', message);
            return;
        }

        AuthService.register(data).then(function () {
            sessionStorage.setItem('notice', 'Account created. You can log in now.');
            window.location.hash = '#/login';
        }).catch(function (error) {
            showAlert('form-error', error.message);
        });
    });
}
