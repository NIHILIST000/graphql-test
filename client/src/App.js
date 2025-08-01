import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_USERS, ADD_USER, UPDATE_USER, DELETE_USER, CLEAR_USERS } from './graphql/queries';
import './App.css';

function App() {
  const [formData, setFormData] = useState({ id: '', name: '', age: '', email: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [notification, setNotification] = useState(null);

  const { loading, error, data } = useQuery(GET_USERS);
  const [addUser] = useMutation(ADD_USER, {
    refetchQueries: [GET_USERS],
    onCompleted: () => showNotification('User added successfully!'),
    onError: (err) => showNotification(err.message, true)
  });

  const [updateUser] = useMutation(UPDATE_USER, {
    refetchQueries: [GET_USERS],
    onCompleted: () => showNotification('User updated successfully!'),
    onError: (err) => showNotification(err.message, true)
  });

  const [deleteUser] = useMutation(DELETE_USER, {
    refetchQueries: [GET_USERS],
    onCompleted: () => showNotification('User deleted successfully!'),
    onError: (err) => showNotification(err.message, true)
  });

  const [clearUsers] = useMutation(CLEAR_USERS, {
    refetchQueries: [GET_USERS],
    onCompleted: () => showNotification('All users cleared!'),
    onError: (err) => showNotification(err.message, true)
  });

  const showNotification = (message, isError = false) => {
    setNotification({ message, isError });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const variables = { ...formData, age: parseInt(formData.age) };

    try {
      if (isEditing) {
        await updateUser({ variables });
      } else {
        await addUser({ variables });
      }
      setFormData({ id: '', name: '', age: '', email: '' });
      setIsEditing(false);
    } catch (err) {
      console.error('Mutation error:', err);
    }
  };

  const handleEdit = (user) => {
    setFormData({ ...user, age: String(user.age) });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteUser({ variables: { id } });
    }
  };

  if (loading) return <div className="loading-spinner"></div>;
  if (error) return <div className="error-message">Error: {error.message}</div>;

  return (
      <div className="app-container">
        {notification && (
            <div className={`notification ${notification.isError ? 'error' : 'success'}`}>
              {notification.message}
            </div>
        )}

        <header className="app-header">
          <h1>User Management System</h1>
        </header>

        <main className="app-main">
          <section className="user-form-section">
            <h2>{isEditing ? 'Edit User' : 'Add New User'}</h2>
            <form onSubmit={handleSubmit} className="user-form">
              <div className="form-group">
                <label>Name</label>
                <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter name"
                    required
                />
              </div>

              <div className="form-group">
                <label>Age</label>
                <input
                    name="age"
                    type="number"
                    min="1"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="Enter age"
                    required
                />
              </div>

              <div className="form-group">
                <label>Email (optional)</label>
                <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="primary-btn">
                  {isEditing ? 'Update User' : 'Add User'}
                </button>
                {isEditing && (
                    <button type="button" onClick={() => setIsEditing(false)} className="secondary-btn">
                      Cancel
                    </button>
                )}
              </div>
            </form>
          </section>

          <section className="user-list-section">
            <div className="section-header">
              <h2>User List ({data?.users?.length || 0})</h2>
              {data?.users?.length > 0 && (
                  <button onClick={() => {
                    if (window.confirm('Are you sure you want to clear all users?')) {
                      clearUsers();
                    }
                  }} className="danger-btn">
                    Clear All
                  </button>
              )}
            </div>

            {data?.users?.length === 0 ? (
                <div className="empty-state">
                  <p>No users found. Add your first user!</p>
                </div>
            ) : (
                <div className="user-grid">
                  {data?.users?.map(user => (
                      <div key={user.id} className="user-card">
                        <div className="user-info">
                          <h3>{user.name}</h3>
                          <p>Age: {user.age}</p>
                          {user.email && <p>Email: {user.email}</p>}
                        </div>
                        <div className="user-actions">
                          <button onClick={() => handleEdit(user)} className="edit-btn">
                            Edit
                          </button>
                          <button onClick={() => confirmDelete(user.id)} className="delete-btn">
                            Delete
                          </button>
                        </div>
                      </div>
                  ))}
                </div>
            )}
          </section>
        </main>
      </div>
  );
}

export default App;