var AuthService = {
    currentUser: function () {
        if (!localStorage.getItem('token')) {
            localStorage.removeItem('user');
            return null;
        }
        var raw = localStorage.getItem('user');
        if (!raw) {
            localStorage.removeItem('token');
            return null;
        }
        try {
            return JSON.parse(raw);
        } catch (error) {
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            return null;
        }
    },

    register: function (data) {
        return Http.post('/auth/register', data);
    },

    login: function (email, password) {
        return Http.post('/auth/login', {
            email: email,
            password: password
        }).then(function (data) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            return data.user;
        });
    },

    logout: function () {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }
};
