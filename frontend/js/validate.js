function requiredMessage(data, fields) {
    for (var i = 0; i < fields.length; i++) {
        var value = data[fields[i]];
        if (value === undefined || value === null || String(value).trim() === '') {
            return labelFor(fields[i]) + ' is required.';
        }
    }
    return '';
}

function labelFor(field) {
    var text = field.replace(/_/g, ' ');
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function emailMessage(email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return 'Email is not valid.';
    }
    return '';
}

function passwordMessage(password) {
    if (password.length < 6) {
        return 'Password must be at least 6 characters.';
    }
    return '';
}

function phoneMessage(phone) {
    if (phone.length < 6 || phone.length > 30 || !/\d/.test(phone)) {
        return 'Phone is not valid.';
    }
    return '';
}

function isbnMessage(isbn) {
    var clean = isbn.replace(/[^0-9Xx]/g, '');
    if (clean.length !== 10 && clean.length !== 13) {
        return 'ISBN must be 10 or 13 characters.';
    }
    return '';
}

function yearMessage(year) {
    var number = Number(year);
    var max = new Date().getFullYear() + 1;
    if (!Number.isInteger(number) || number < 1000 || number > max) {
        return 'Publication year is not valid.';
    }
    return '';
}

function copiesMessage(copies) {
    var number = Number(copies);
    if (!Number.isInteger(number) || number < 1) {
        return 'Total copies must be at least 1.';
    }
    return '';
}

function ratingMessage(rating) {
    var number = Number(rating);
    if (!Number.isInteger(number) || number < 1 || number > 5) {
        return 'Rating must be from 1 to 5.';
    }
    return '';
}

function dueDateMessage(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return 'Due date is not valid.';
    }
    var today = new Date();
    var month = String(today.getMonth() + 1);
    var day = String(today.getDate());
    if (month.length === 1) {
        month = '0' + month;
    }
    if (day.length === 1) {
        day = '0' + day;
    }
    var todayText = today.getFullYear() + '-' + month + '-' + day;
    if (date < todayText) {
        return 'Due date cannot be in the past.';
    }
    return '';
}

function textMessage(value, label, max) {
    if (!value || String(value).trim() === '') {
        return label + ' is required.';
    }
    if (String(value).trim().length > max) {
        return label + ' is too long.';
    }
    return '';
}
