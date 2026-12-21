var Http = {
    request: function (method, path, body) {
        var headers = { 'Content-Type': 'application/json' };
        var token = localStorage.getItem('token');
        if (token) {
            headers.Authorization = 'Bearer ' + token;
        }

        return fetch(AppConfig.apiOrigin + '/api' + path, {
            method: method,
            headers: headers,
            body: body ? JSON.stringify(body) : undefined
        }).then(function (response) {
            return response.text().then(function (text) {
                var data = {};
                if (text) {
                    try {
                        data = JSON.parse(text);
                    } catch (error) {
                        data = {};
                    }
                }

                // A wrong password is also 401. Stay on the login form so the message shows.
                var isLogin = path.indexOf('/auth/login') === 0;
                if (response.status === 401 && !isLogin) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    if (window.location.hash !== '#/login') {
                        window.location.hash = '#/login';
                    }
                }

                if (!response.ok) {
                    var error = new Error(data.message || 'Request failed.');
                    error.status = response.status;
                    throw error;
                }
                return data;
            });
        });
    },

    get: function (path) {
        return this.request('GET', path);
    },

    post: function (path, body) {
        return this.request('POST', path, body);
    },

    put: function (path, body) {
        return this.request('PUT', path, body);
    },

    patch: function (path, body) {
        return this.request('PATCH', path, body);
    },

    del: function (path) {
        return this.request('DELETE', path);
    }
};
