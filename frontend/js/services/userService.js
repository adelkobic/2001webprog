var UserService = {
    list: function () {
        return Http.get('/users');
    },

    listPatrons: function () {
        return Http.get('/users?role=patron');
    },

    create: function (data) {
        return Http.post('/users', data);
    },

    update: function (id, data) {
        return Http.put('/users/' + id, data);
    },

    remove: function (id) {
        return Http.del('/users/' + id);
    }
};
