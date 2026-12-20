function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function showAlert(id, message) {
    var box = document.getElementById(id);
    if (!box) {
        return;
    }
    if (!message) {
        box.classList.add('d-none');
        box.textContent = '';
        return;
    }
    box.classList.remove('d-none');
    box.textContent = message;
}

function fieldValue(id) {
    return document.getElementById(id).value.trim();
}

function statusBadge(status) {
    var color = 'secondary';
    if (status === 'active') {
        color = 'success';
    } else if (status === 'overdue') {
        color = 'danger';
    }
    return '<span class="badge text-bg-' + color + '">' + escapeHtml(status) + '</span>';
}

function updateNav() {
    var user = AuthService.currentUser();
    var items = document.querySelectorAll('[data-roles]');
    items.forEach(function (item) {
        var roles = item.getAttribute('data-roles').split(' ');
        var show = false;
        if (!user && roles.indexOf('guest') !== -1) {
            show = true;
        }
        if (user && roles.indexOf('user') !== -1) {
            show = true;
        }
        if (user && roles.indexOf(user.role) !== -1) {
            show = true;
        }
        item.classList.toggle('d-none', !show);
    });

    var label = document.getElementById('user-label');
    if (user) {
        label.textContent = user.first_name + ' ' + user.last_name + ' (' + user.role + ')';
    } else {
        label.textContent = '';
    }
}

document.getElementById('logout-btn').addEventListener('click', function () {
    AuthService.logout();
    if (window.location.hash === '#/login') {
        Router.go();
    } else {
        window.location.hash = '#/login';
    }
});

updateNav();
Router.start();
