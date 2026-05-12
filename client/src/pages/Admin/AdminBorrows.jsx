import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Alert, 
  Spinner, 
  Badge,
  Form,
  Row,
  Col
} from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminBorrows } from '../../store/slices/adminSlice';

const AdminBorrows = () => {
  const dispatch = useDispatch();
  const admin = useSelector((state) => state.admin || {});
  const { borrows = [], loading, error, pagination } = admin;
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    dispatch(fetchAdminBorrows({ page: 1, limit: 10, search, status: statusFilter }));
  }, [dispatch, search, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(fetchAdminBorrows({ page: 1, limit: 10, search, status: statusFilter }));
  };

  const handlePageChange = (page) => {
    dispatch(fetchAdminBorrows({ page, limit: 10, search, status: statusFilter }));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'BORROWED':
        return <Badge bg="primary">Borrowed</Badge>;
      case 'RETURNED':
        return <Badge bg="success">Returned</Badge>;
      case 'OVERDUE':
        return <Badge bg="danger">Overdue</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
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
          <h1>All Borrows</h1>
          <p className="mb-0">Manage and view all borrow records</p>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="mb-4">
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row className="align-items-end">
              <Col md={4}>
                <Form.Group controlId="search">
                  <Form.Label>Search</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Search by user, book title, or author..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group controlId="status">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="">All Status</option>
                    <option value="BORROWED">Borrowed</option>
                    <option value="RETURNED">Returned</option>
                    <option value="OVERDUE">Overdue</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={2}>
                <Button type="submit" variant="primary">
                  Search
                </Button>
              </Col>
              <Col md={3}>
                <Button 
                  variant="outline-secondary" 
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('');
                    dispatch(fetchAdminBorrows({ page: 1, limit: 10 }));
                  }}
                >
                  Clear Filters
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      <Card>
        <Card.Body>
          {borrows && borrows.length > 0 ? (
            <>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Book</th>
                    <th>Author</th>
                    <th>Borrowed Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {borrows.map((borrow) => (
                    <tr key={borrow.id}>
                      <td>{borrow.id}</td>
                      <td>
                        <div>
                          <div className="fw-bold">{borrow.user?.name}</div>
                          <small className="text-muted">{borrow.user?.email}</small>
                        </div>
                      </td>
                      <td>
                        <div className="fw-bold">{borrow.book?.title}</div>
                        <small className="text-muted">ISBN: {borrow.book?.isbn}</small>
                      </td>
                      <td>{borrow.book?.author}</td>
                      <td>{formatDate(borrow.borrowedAt || borrow.createdAt)}</td>
                      <td>{formatDate(borrow.dueDate)}</td>
                      <td>{getStatusBadge(borrow.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {/* Pagination */}
              {pagination && pagination.pages > 1 && (
                <div className="d-flex justify-content-center mt-3">
                  <nav>
                    <ul className="pagination">
                      <li className={`page-item ${pagination.page === 1 ? 'disabled' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => handlePageChange(pagination.page - 1)}
                        >
                          Previous
                        </button>
                      </li>
                      {[...Array(pagination.pages)].map((_, index) => (
                        <li
                          key={index + 1}
                          className={`page-item ${pagination.page === index + 1 ? 'active' : ''}`}
                        >
                          <button
                            className="page-link"
                            onClick={() => handlePageChange(index + 1)}
                          >
                            {index + 1}
                          </button>
                        </li>
                      ))}
                      <li className={`page-item ${pagination.page === pagination.pages ? 'disabled' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => handlePageChange(pagination.page + 1)}
                        >
                          Next
                        </button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted">
                {search || statusFilter ? 'No borrows found matching your criteria' : 'No borrows found'}
              </p>
              <Button 
                variant="primary" 
                onClick={() => {
                  setSearch('');
                  setStatusFilter('');
                  dispatch(fetchAdminBorrows({ page: 1, limit: 10 }));
                }}
              >
                {search || statusFilter ? 'Clear Filters' : 'Refresh'}
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default AdminBorrows;
