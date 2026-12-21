var ReviewService = {
    list: function (bookId) {
        var path = '/reviews';
        if (bookId) {
            path += '?book_id=' + encodeURIComponent(bookId);
        }
        return Http.get(path);
    },

    save: function (data) {
        return Http.post('/reviews', data);
    },

    update: function (id, data) {
        return Http.put('/reviews/' + id, data);
    },

    remove: function (id) {
        return Http.del('/reviews/' + id);
    }
};
