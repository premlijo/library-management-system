import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Alert, 
  Spinner, 
  Modal, 
  Form, 
  Badge
} from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers, createUser, updateUserRole, deleteUser } from '../../store/slices/adminSlice';

const UserManagement = () => {
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);
  const isAdmin = currentUser?.role === 'ADMIN';

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [processing, setProcessing] = useState({});
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  
  // Form data
  const [createFormData, setCreateFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'USER'
  });
  

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setError('');
        
        const params = {
          page: currentPage,
          limit: 10,
        };
        
        if (searchTerm) params.search = searchTerm;
        if (roleFilter) params.role = roleFilter;
        
        const response = await dispatch(fetchUsers(params));
        setUsers(response.payload.users);
        setTotalPages(response.payload.totalPages);
        setTotalUsers(response.payload.totalUsers);
        
      } catch (err) {
        setError('Failed to fetch users');
      } finally {
        setLoading(false);
      }
    };
    
    loadUsers();
  }, [currentPage, searchTerm, roleFilter, dispatch]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await dispatch(createUser(createFormData)).unwrap();
      alert('User created successfully!');
      setShowCreateModal(false);
      setCreateFormData({
        name: '',
        email: '',
        password: '',
        role: 'USER'
      });
    } catch (err) {
      alert(err || 'Failed to create user');
    }
  };

  const handleRoleChange = async () => {
    if (!selectedUser) return;

    try {
      const response = await dispatch(updateUserRole({
        userId: selectedUser.id,
        role: selectedUser.role
      })).unwrap();
      alert('User role updated successfully!');
      setShowRoleModal(false);
      setSelectedUser(null);
    } catch (err) {
      alert(err || 'Failed to update user role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await dispatch(deleteUser(userId)).unwrap();
      alert('User deleted successfully!');
    } catch (err) {
      alert(err || 'Failed to delete user');
    }
  };

  const openRoleModal = (user) => {
    setSelectedUser({ ...user });
    setShowRoleModal(true);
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
          <h1>User Management</h1>
          <p className="mb-0">Manage system users and permissions</p>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Controls */}
      <Card className="mb-4">
        <Card.Body>
          <div className="row align-items-end">
            <div className="col-md-4">
              <Form.Group>
                <Form.Label>Search Users</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </Form.Group>
            </div>
            <div className="col-md-3">
              <Form.Group>
                <Form.Label>Filter by Role</Form.Label>
                <Form.Select
                  value={roleFilter}
                  onChange={(e) => {
                    setRoleFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="">All Roles</option>
                  <option value="USER">User</option>
                  <option value="ADMIN">Admin</option>
                </Form.Select>
              </Form.Group>
            </div>
            <div className="col-md-5">
              <Button 
                variant="primary" 
                onClick={() => setShowCreateModal(true)}
                className="me-2"
              >
                Create New User
              </Button>
              <Button variant="outline-secondary" onClick={fetchUsers}>
                Refresh
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Users Table */}
      <Card>
        <Card.Header>
          <h5 className="mb-0">System Users</h5>
        </Card.Header>
        <Card.Body>
          {users.length > 0 ? (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Total Borrows</th>
                    <th>Joined Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <strong>{user.name}</strong>
                        {user.id === currentUser?.id && (
                          <Badge bg="info" className="ms-2">You</Badge>
                        )}
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <Badge bg={user.role === 'ADMIN' ? 'danger' : 'primary'}>
                          {user.role}
                        </Badge>
                      </td>
                      <td>{user._count.borrowedRecords}</td>
                      <td>{formatDate(user.createdAt)}</td>
                      <td>
                        <div className="btn-group" role="group">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => openRoleModal(user)}
                            disabled={processing[user.id] || user.id === currentUser?.id}
                          >
                            Change Role
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDeleteUser(user.id)}
                            disabled={processing[user.id] || user.id === currentUser?.id}
                          >
                            {processing[user.id] ? 'Deleting...' : 'Delete'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-5">
              <h5>No users found</h5>
              <p className="text-muted">Try adjusting your search criteria</p>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Create User Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create New User</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateUser}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={createFormData.name}
                onChange={(e) => setCreateFormData({
                  ...createFormData,
                  [e.target.name]: e.target.value
                })}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email Address</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={createFormData.email}
                onChange={(e) => setCreateFormData({
                  ...createFormData,
                  [e.target.name]: e.target.value
                })}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={createFormData.password}
                onChange={(e) => setCreateFormData({
                  ...createFormData,
                  [e.target.name]: e.target.value
                })}
                required
                minLength="6"
              />
              <Form.Text className="text-muted">
                Password must be at least 6 characters long.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select
                name="role"
                value={createFormData.role}
                onChange={(e) => setCreateFormData({
                  ...createFormData,
                  [e.target.name]: e.target.value
                })}
                required
              >
                <option value="USER">User</option>
                <option value="ADMIN">Admin</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowCreateModal(false)}
              disabled={processing.create}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={processing.create}
            >
              {processing.create ? 'Creating...' : 'Create User'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Change Role Modal */}
      <Modal show={showRoleModal} onHide={() => setShowRoleModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Change User Role</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <div>
              <p>
                <strong>User:</strong> {selectedUser.name} ({selectedUser.email})
              </p>
              <Form.Group>
                <Form.Label>New Role</Form.Label>
                <Form.Select
                  value={selectedUser.role}
                  onChange={(e) => setSelectedUser({
                    ...selectedUser,
                    role: e.target.value
                  })}
                >
                  <option value="USER">User</option>
                  <option value="ADMIN">Admin</option>
                </Form.Select>
              </Form.Group>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowRoleModal(false)}
            disabled={processing.role}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleRoleChange}
            disabled={processing.role}
          >
            {processing.role ? 'Updating...' : 'Update Role'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default UserManagement;
