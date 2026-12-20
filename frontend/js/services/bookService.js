var BookService = {
    list: function (search, genreId) {
        var path = '/books?search=' + encodeURIComponent(search || '');
        if (genreId) {
            path += '&genre_id=' + encodeURIComponent(genreId);
        }
        return Http.get(path);
    },

    get: function (id) {
        return Http.get('/books/' + id);
    },

    cover: function (isbn) {
        return OpenLibraryService.coverForIsbn(isbn);
    },

    create: function (data) {
        return Http.post('/books', data);
    },

    update: function (id, data) {
        return Http.put('/books/' + id, data);
    },

    remove: function (id) {
        return Http.del('/books/' + id);
    }
};
