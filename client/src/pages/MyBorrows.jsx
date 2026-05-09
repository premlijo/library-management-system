import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Card, 
  Table, 
  Button, 
  Alert, 
  Spinner, 
  Badge,
  Modal,
  Form
} from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyBorrows, returnBook, extendDueDate } from '../store/slices/borrowsSlice';

const MyBorrows = () => {
  const dispatch = useDispatch();
  const { myBorrows, loading } = useSelector((state) => state.borrows);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [selectedBorrow, setSelectedBorrow] = useState(null);
  const [extending, setExtending] = useState(false);
  const [returning, setReturning] = useState({});
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const params = {
      page: currentPage,
      limit: 10,
    };
    
    if (statusFilter) params.status = statusFilter;
    
    dispatch(fetchMyBorrows(params));
  }, [currentPage, statusFilter, dispatch]);

  const handleReturn = async (borrowId) => {
    if (!window.confirm('Are you sure you want to return this book?')) {
      return;
    }

    try {
      const result = await dispatch(returnBook(borrowId)).unwrap();
      alert('Book returned successfully!');
    } catch (err) {
      alert(err || 'Failed to return book');
    }
  };

  const handleExtend = async () => {
    if (!selectedBorrow) return;

    try {
      const result = await dispatch(extendDueDate({ 
        borrowId: selectedBorrow.id, 
        extendDays: 7 
      })).unwrap();
      alert('Due date extended successfully!');
      setShowExtendModal(false);
      setSelectedBorrow(null);
    } catch (err) {
      alert(err || 'Failed to extend due date');
    }
  };

  const openExtendModal = (borrow) => {
    setSelectedBorrow(borrow);
    setShowExtendModal(true);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'BORROWED':
        return <Badge bg="warning">Borrowed</Badge>;
      case 'RETURNED':
        return <Badge bg="success">Returned</Badge>;
      case 'OVERDUE':
        return <Badge bg="danger">Overdue</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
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
          <h1>My Borrowed Books</h1>
          <p className="mb-0">Manage your borrowed books and returns</p>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Filter */}
      <Card className="mb-4">
        <Card.Body>
          <div className="row align-items-end">
            <div className="col-md-3">
              <Form.Group>
                <Form.Label>Filter by Status</Form.Label>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="">All Status</option>
                  <option value="BORROWED">Borrowed</option>
                  <option value="RETURNED">Returned</option>
                  <option value="OVERDUE">Overdue</option>
                </Form.Select>
              </Form.Group>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Borrows Table */}
      <Card>
        <Card.Header>
          <h5 className="mb-0">Borrow History</h5>
        </Card.Header>
        <Card.Body>
          {myBorrows.length > 0 ? (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Author</th>
                    <th>Borrowed Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {myBorrows.map((borrow) => (
                    <tr key={borrow.id}>
                      <td>
                        <strong>{borrow.book.title}</strong>
                        {borrow.book.isbn && (
                          <div className="text-muted small">
                            ISBN: {borrow.book.isbn}
                          </div>
                        )}
                      </td>
                      <td>{borrow.book.author}</td>
                      <td>{formatDate(borrow.borrowedAt)}</td>
                      <td>
                        <span className={isOverdue(borrow.dueDate) ? 'text-danger' : ''}>
                          {formatDate(borrow.dueDate)}
                        </span>
                        {isOverdue(borrow.dueDate) && borrow.status === 'BORROWED' && (
                          <div className="text-danger small">
                            <strong>OVERDUE</strong>
                          </div>
                        )}
                      </td>
                      <td>{getStatusBadge(borrow.status)}</td>
                      <td>
                        <div className="btn-group" role="group">
                          {borrow.status === 'BORROWED' && (
                            <>
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleReturn(borrow.id)}
                                disabled={returning[borrow.id]}
                              >
                                {returning[borrow.id] ? (
                                  <>
                                    <Spinner
                                      as="span"
                                      animation="border"
                                      size="sm"
                                      role="status"
                                      aria-hidden="true"
                                      className="me-1"
                                    />
                                    Returning...
                                  </>
                                ) : (
                                  'Return'
                                )}
                              </Button>
                              <Button
                                variant="outline-primary"
                                size="sm"
                                onClick={() => openExtendModal(borrow)}
                              >
                                Extend
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-5">
              <h5>No borrow records found</h5>
              <p className="text-muted">
                {statusFilter ? 'Try changing the filter' : 'You haven\'t borrowed any books yet'}
              </p>
              {!statusFilter && (
                <Button 
                  variant="primary" 
                  onClick={() => window.location.href = '/books'}
                >
                  Browse Books
                </Button>
              )}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <nav>
            <ul className="pagination">
              <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  Previous
                </button>
              </li>
              {[...Array(totalPages)].map((_, index) => (
                <li
                  key={index + 1}
                  className={`page-item ${currentPage === index + 1 ? 'active' : ''}`}
                >
                  <button
                    className="page-link"
                    onClick={() => setCurrentPage(index + 1)}
                  >
                    {index + 1}
                  </button>
                </li>
              ))}
              <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      {/* Extend Due Date Modal */}
      <Modal show={showExtendModal} onHide={() => setShowExtendModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Extend Due Date</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedBorrow && (
            <div>
              <p>
                <strong>Book:</strong> {selectedBorrow.book.title}
              </p>
              <p>
                <strong>Current Due Date:</strong> {formatDate(selectedBorrow.dueDate)}
              </p>
              <p>
                <strong>Extension:</strong> 7 days
              </p>
              <p>
                <strong>New Due Date:</strong> {formatDate(
                  new Date(selectedBorrow.dueDate).setDate(
                    new Date(selectedBorrow.dueDate).getDate() + 7
                  )
                )}
              </p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowExtendModal(false)}
            disabled={extending}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleExtend}
            disabled={extending}
          >
            {extending ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Extending...
              </>
            ) : (
              'Extend Due Date'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MyBorrows;
