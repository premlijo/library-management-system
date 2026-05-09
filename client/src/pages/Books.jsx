import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Card, 
  Row, 
  Col, 
  Form, 
  Button, 
  Alert, 
  Spinner, 
  Modal,
  Badge,
  Pagination
} from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBooks, borrowBook } from '../store/slices/booksSlice';

const Books = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { books, loading, error, pagination } = useSelector((state) => state.books);
  const isAdmin = user?.role === 'ADMIN';
  const [searchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [borrowing, setBorrowing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showAvailableOnly, setShowAvailableOnly] = useState(searchParams.get('availableOnly') === 'true');

  useEffect(() => {
    const params = {
      page: currentPage,
      limit: 12,
      availableOnly: showAvailableOnly,
    };
    
    if (searchTerm) params.search = searchTerm;
    if (selectedGenre) params.genre = selectedGenre;
    if (selectedAuthor) params.author = selectedAuthor;
    
    dispatch(fetchBooks(params));
  }, [currentPage, searchTerm, selectedGenre, selectedAuthor, showAvailableOnly, dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleBorrow = async (bookId) => {
    try {
      const result = await dispatch(borrowBook(bookId)).unwrap();
      alert('Book borrowed successfully!');
    } catch (err) {
      alert(err || 'Failed to borrow book');
    }
  };

  const handleBookClick = (book) => {
    setSelectedBook(book);
    setShowModal(true);
  };

  const getAvailabilityBadge = (book) => {
    if (book.availableCopies === 0) {
      return <Badge bg="danger">Not Available</Badge>;
    } else if (book.availableCopies < book.totalCopies) {
      return <Badge bg="warning">Limited ({book.availableCopies} left)</Badge>;
    } else {
      return <Badge bg="success">Available</Badge>;
    }
  };

  const renderPagination = () => {
    const totalPages = Math.ceil((pagination?.total || 0) / 12);
    if (totalPages <= 1) return null;

    const items = [];
    for (let number = 1; number <= totalPages; number++) {
      items.push(
        <Pagination.Item
          key={number}
          active={number === currentPage}
          onClick={() => setCurrentPage(number)}
        >
          {number}
        </Pagination.Item>
      );
    }

    return (
      <div className="d-flex justify-content-center mt-4">
        <Pagination>
          <Pagination.Prev 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          />
          {items}
          <Pagination.Next 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          />
        </Pagination>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="page-header">
        <div className="container">
          <h1>Library Books</h1>
          <p className="mb-0">Browse and manage our book collection</p>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Search and Filter */}
      <Card className="mb-4">
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row>
              <Col md={3}>
                <Form.Group>
                  <Form.Control
                    type="text"
                    placeholder="Search books..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Control
                    type="text"
                    placeholder="Filter by author..."
                    value={selectedAuthor}
                    onChange={(e) => setSelectedAuthor(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Control
                    type="text"
                    placeholder="Filter by genre..."
                    value={selectedGenre}
                    onChange={(e) => setSelectedGenre(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Button 
                  type="submit" 
                  variant="primary" 
                  className="w-100"
                >
                  Search
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Toggle Available Books */}
      <Card className="mb-4">
        <Card.Body>
          <Form>
            <Form.Check 
              type="checkbox"
              id="availableOnly"
              label="Show only available books"
              checked={showAvailableOnly}
              onChange={(e) => setShowAvailableOnly(e.target.checked)}
            />
          </Form>
        </Card.Body>
      </Card>

      {/* Results Summary */}
      <div className="mb-3">
        <p className="text-muted">
          Showing {books.filter(book => !showAvailableOnly || book.availableCopies > 0).length} of {pagination?.total || 0} {showAvailableOnly ? 'available' : 'total'} books
        </p>
      </div>

      {/* Books Grid */}
      <Row>
        {books.filter(book => !showAvailableOnly || book.availableCopies > 0).map((book) => (
          <Col key={book.id} md={6} lg={4} className="mb-4">
            <Card className="h-100 book-card">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h5 className="card-title text-truncate">{book.title}</h5>
                  {getAvailabilityBadge(book)}
                </div>
                
                <p className="text-muted mb-2">by {book.author}</p>
                
                {book.genre && (
                  <Badge bg="secondary" className="me-2 mb-2">
                    {book.genre}
                  </Badge>
                )}
                
                {book.isbn && (
                  <div className="text-muted small mb-3">
                    ISBN: {book.isbn}
                  </div>
                )}
                
                {book.description && (
                  <p className="text-truncate-2 text-muted mb-3">
                    {book.description}
                  </p>
                )}
                
                <div className="d-flex justify-content-between align-items-center">
                  <small className="text-muted">
                    {book.availableCopies} / {book.totalCopies} available
                  </small>
                  <div>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => handleBookClick(book)}
                    >
                      View Details
                    </Button>
                    {!isAdmin && book.availableCopies > 0 && (
                      <Button
                        variant="primary"
                        size="sm"
                        className="ms-2"
                        onClick={() => handleBorrow(book.id)}
                        disabled={borrowing}
                      >
                        Borrow
                      </Button>
                    )}
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {books.length === 0 && (
        <div className="text-center py-5">
          <h4>No books found</h4>
          <p className="text-muted">Try adjusting your search criteria</p>
        </div>
      )}

      {renderPagination()}

      {/* Book Details Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{selectedBook?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedBook && (
            <div>
              <Row>
                <Col md={8}>
                  <h5>by {selectedBook.author}</h5>
                  {selectedBook.genre && (
                    <Badge bg="secondary" className="me-2">
                      {selectedBook.genre}
                    </Badge>
                  )}
                  {selectedBook.isbn && (
                    <p className="text-muted mt-2">
                      <strong>ISBN:</strong> {selectedBook.isbn}
                    </p>
                  )}
                  {selectedBook.description && (
                    <div className="mt-3">
                      <h6>Description</h6>
                      <p>{selectedBook.description}</p>
                    </div>
                  )}
                </Col>
                <Col md={4}>
                  <div className="text-center">
                    <h4>Availability</h4>
                    <div className="mb-3">
                      {getAvailabilityBadge(selectedBook)}
                    </div>
                    <p className="text-muted">
                      {selectedBook.availableCopies} of {selectedBook.totalCopies} copies available
                    </p>
                    {!isAdmin && selectedBook.availableCopies > 0 && (
                      <Button
                        variant="primary"
                        onClick={() => {
                          handleBorrow(selectedBook.id);
                          setShowModal(false);
                        }}
                        disabled={borrowing}
                      >
                        {borrowing ? 'Borrowing...' : 'Borrow This Book'}
                      </Button>
                    )}
                  </div>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Books;
