const getStatusClass = (status) => {
  if (status === 'Completed') return 'status-completed'
  if (status === 'Currently Reading') return 'status-reading'
  return 'status-toread'
}

const BookTable = ({ books }) => {
  return (
    <div className="table-wrapper">
      <table className="book-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Category</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => {
            const status = book.status || 'To Read'
            const statusClass = getStatusClass(status)
            return (
              <tr key={book._id || `${book.title}-${book.author}`}>
                <td className="table-title">{book.title}</td>
                <td className="table-author">{book.author}</td>
                <td>
                  {book.category ? (
                    <span className="category-tag">{book.category}</span>
                  ) : (
                    <span className="category-tag category-muted">Uncategorized</span>
                  )}
                </td>
                <td>
                  <span className={`status-badge ${statusClass}`}>
                    <span className="status-dot" aria-hidden="true" />
                    {status}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default BookTable
