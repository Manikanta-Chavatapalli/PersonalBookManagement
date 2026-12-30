const getStatusClass = (status) => {
  if (status === 'Completed') return 'status-completed'
  if (status === 'Currently Reading') return 'status-reading'
  return 'status-toread'
}

const BookCard = ({ book }) => {
  const status = book.status || 'To Read'
  const statusClass = getStatusClass(status)

  return (
    <article className={`book-card ${statusClass}-accent`}>
      <div className="book-card-top">
        <span className={`status-badge ${statusClass}`}>
          <span className="status-dot" aria-hidden="true" />
          {status}
        </span>
        {book.category ? (
          <span className="category-tag">{book.category}</span>
        ) : (
          <span className="category-tag category-muted">Uncategorized</span>
        )}
      </div>

      <h3 className="book-title">{book.title}</h3>
      <p className="book-author">by {book.author}</p>
    </article>
  )
}

export default BookCard
