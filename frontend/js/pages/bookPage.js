function showBookPage(bookId) {
    var user = AuthService.currentUser();
    var detail = document.getElementById('book-detail');
    var reviewForm = document.getElementById('review-form');
    BookService.get(bookId).then(function (book) {
        if (document.getElementById('book-detail') !== detail) {
            return;
        }
        var html = '<div class="row">';
        html += '<div class="col-md-4 mb-3">';
        html += '<img class="detail-cover" id="cover-' + book.id + '" src="assets/no-cover.png" alt="Cover of ' + escapeHtml(book.title) + '">';
        html += '<p id="cover-note" class="text-muted small mt-2"></p>';
        html += '</div><div class="col-md-8">';
        html += '<h1 class="h3">' + escapeHtml(book.title) + '</h1>';
        html += '<p>' + escapeHtml(book.author) + '</p>';
        html += '<p>ISBN: ' + escapeHtml(book.isbn) + '</p>';
        html += '<p>Publisher: ' + escapeHtml(book.publisher) + ' (' + book.publication_year + ')</p>';
        html += '<p>Genre: ' + escapeHtml(book.genre_name) + '</p>';
        html += '<p>' + book.available_copies + ' of ' + book.total_copies + ' available</p>';
        html += '<p>' + escapeHtml(book.description) + '</p>';
        html += '</div></div>';
        detail.innerHTML = html;
        var image = document.getElementById('cover-' + book.id);
        var note = document.getElementById('cover-note');
        image.onerror = function () {
            image.onerror = null;
            image.src = 'assets/no-cover.png';
        };
        BookService.cover(book.isbn).then(function (data) {
            if (document.getElementById('book-detail') === detail && data.cover_url) {
                image.src = data.cover_url;
            }
            if (document.getElementById('book-detail') === detail && data.message) {
                note.textContent = data.message;
            }
        }).catch(function () {
            if (document.getElementById('book-detail') === detail) {
                note.textContent = 'Cover image is not available right now.';
            }
        });
    }).catch(function (error) {
        if (document.getElementById('book-detail') === detail) {
            showAlert('page-alert', error.message);
        }
    });

    if (user && user.role === 'patron') {
        document.getElementById('review-form').classList.remove('d-none');
    }

    loadReviews(bookId);

    reviewForm.addEventListener('submit', function (event) {
        event.preventDefault();
        showAlert('review-error', '');
        var data = {
            book_id: Number(bookId),
            rating: fieldValue('rating'),
            comment: fieldValue('comment')
        };
        var message = requiredMessage(data, ['rating', 'comment']);
        if (!message) {
            message = ratingMessage(data.rating);
        }
        if (!message) {
            message = textMessage(data.comment, 'Comment', 500);
        }
        if (message) {
            showAlert('review-error', message);
            return;
        }
        ReviewService.save(data).then(function () {
            if (document.getElementById('review-form') === reviewForm) {
                document.getElementById('comment').value = data.comment;
                loadReviews(bookId);
            }
        }).catch(function (error) {
            if (document.getElementById('review-form') === reviewForm) {
                showAlert('review-error', error.message);
            }
        });
    });
}

function loadReviews(bookId) {
    var user = AuthService.currentUser();
    var box = document.getElementById('review-list');
    if (!box) {
        return;
    }
    ReviewService.list(bookId).then(function (reviews) {
        if (document.getElementById('review-list') !== box) {
            return;
        }
        if (!reviews.length) {
            box.innerHTML = '<p class="empty-reviews">No reviews yet.</p>';
            return;
        }
        var html = '';
        reviews.forEach(function (review) {
            html += '<article class="review-bubble" data-review="' + review.id + '">';
            html += '<header class="review-bubble-header">';
            html += '<strong class="review-author">' + escapeHtml(review.first_name + ' ' + review.last_name) + '</strong>';
            html += '<span class="review-rating" aria-label="Rated ' + escapeHtml(review.rating) + ' out of 5">' + escapeHtml(review.rating) + '/5</span>';
            html += '</header>';
            html += '<p class="review-comment">' + escapeHtml(review.comment) + '</p>';
            if (user && (user.role === 'admin' || user.id === review.user_id)) {
                html += '<button class="btn btn-outline-danger btn-sm review-delete" type="button" data-delete-review="' + review.id + '">Delete</button>';
            }
            if (user && user.id === review.user_id) {
                document.getElementById('rating').value = review.rating;
                document.getElementById('comment').value = review.comment;
            }
            html += '</article>';
        });
        box.innerHTML = html;
    }).catch(function (error) {
        if (document.getElementById('review-list') === box) {
            showAlert('page-alert', error.message);
        }
    });

    box.onclick = function (event) {
        var button = event.target.closest('[data-delete-review]');
        if (!button) {
            return;
        }
        if (!window.confirm('Delete this review?')) {
            return;
        }
        ReviewService.remove(button.getAttribute('data-delete-review')).then(function () {
            if (document.getElementById('review-list') === box) {
                loadReviews(bookId);
            }
        }).catch(function (error) {
            showAlert('page-alert', error.message);
        });
    };
}
