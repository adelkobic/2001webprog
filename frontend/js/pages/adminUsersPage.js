var userRows = [];

function showAdminUsersPage() {
    loadUsers();

    document.getElementById('user-form').addEventListener('submit', function (event) {
        event.preventDefault();
        showAlert('page-alert', '');
        var id = document.getElementById('user-id').value;
        var data = {
            first_name: fieldValue('first_name'),
            last_name: fieldValue('last_name'),
            email: fieldValue('email'),
            phone: fieldValue('phone'),
            password: document.getElementById('password').value,
            role: document.getElementById('role').value
        };
        var message = requiredMessage(data, ['first_name', 'last_name', 'email', 'phone', 'role']);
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
        if (!id && !data.password) {
            message = 'Password is required.';
        }
        if (!message && data.password) {
            message = passwordMessage(data.password);
        }
        if (message) {
            showAlert('page-alert', message);
            return;
        }
        if (id && !data.password) {
            delete data.password;
        }
        var action = id ? UserService.update(id, data) : UserService.create(data);
        action.then(function () {
            resetUserForm();
            loadUsers();
        }).catch(function (error) {
            showAlert('page-alert', error.message);
        });
    });

    document.getElementById('cancel-user').addEventListener('click', resetUserForm);

    document.getElementById('user-table').addEventListener('click', function (event) {
        var editButton = event.target.closest('[data-edit-user]');
        var deleteButton = event.target.closest('[data-delete-user]');
        if (editButton) {
            fillUserForm(editButton.getAttribute('data-edit-user'));
        }
        if (deleteButton) {
            if (!window.confirm('Delete this user?')) {
                return;
            }
            UserService.remove(deleteButton.getAttribute('data-delete-user')).then(function () {
                resetUserForm();
                loadUsers();
            }).catch(function (error) {
                showAlert('page-alert', error.message);
            });
        }
    });
}

function loadUsers() {
    UserService.list().then(function (users) {
        userRows = users;
        var html = '<table class="table bg-white"><thead><tr>';
        html += '<th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th></th>';
        html += '</tr></thead><tbody>';
        users.forEach(function (user) {
            html += '<tr>';
            html += '<td>' + escapeHtml(user.first_name + ' ' + user.last_name) + '</td>';
            html += '<td>' + escapeHtml(user.email) + '</td>';
            html += '<td>' + escapeHtml(user.phone) + '</td>';
            html += '<td>' + escapeHtml(user.role) + '</td>';
            html += '<td>';
            html += '<button class="btn btn-sm btn-outline-primary me-2" type="button" data-edit-user="' + user.id + '">Edit</button>';
            html += '<button class="btn btn-sm btn-outline-danger" type="button" data-delete-user="' + user.id + '">Delete</button>';
            html += '</td></tr>';
        });
        html += '</tbody></table>';
        document.getElementById('user-table').innerHTML = html;
    }).catch(function (error) {
        showAlert('page-alert', error.message);
    });
}

function fillUserForm(id) {
    var user = null;
    userRows.forEach(function (row) {
        if (String(row.id) === String(id)) {
            user = row;
        }
    });
    if (!user) {
        return;
    }
    document.getElementById('user-id').value = user.id;
    document.getElementById('first_name').value = user.first_name;
    document.getElementById('last_name').value = user.last_name;
    document.getElementById('email').value = user.email;
    document.getElementById('phone').value = user.phone;
    document.getElementById('password').value = '';
    document.getElementById('role').value = user.role;
    document.getElementById('password-help').textContent = 'Leave blank to keep the current password.';
    document.getElementById('save-user').textContent = 'Save changes';
    document.getElementById('cancel-user').classList.remove('d-none');
}

function resetUserForm() {
    document.getElementById('user-form').reset();
    document.getElementById('user-id').value = '';
    document.getElementById('password-help').textContent = 'At least 6 characters.';
    document.getElementById('save-user').textContent = 'Add user';
    document.getElementById('cancel-user').classList.add('d-none');
}
