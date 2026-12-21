var RentalService = {
    list: function () {
        return Http.get('/rentals');
    },

    create: function (data) {
        return Http.post('/rentals', data);
    },

    update: function (id, data) {
        return Http.put('/rentals/' + id, data);
    },

    markReturned: function (id) {
        return Http.patch('/rentals/' + id + '/return', { status: 'returned' });
    },

    remove: function (id) {
        return Http.del('/rentals/' + id);
    }
};
