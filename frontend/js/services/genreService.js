var GenreService = {
    list: function () {
        return Http.get('/genres');
    },

    create: function (name) {
        return Http.post('/genres', { name: name });
    },

    update: function (id, name) {
        return Http.put('/genres/' + id, { name: name });
    },

    remove: function (id) {
        return Http.del('/genres/' + id);
    }
};
