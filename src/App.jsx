import React, { useState, useEffect } from 'react';
import './index.css';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [users, setUsers] = useState([]); //Пазим имената на потребителите
  const [loading, setLoading] = useState(true);
  
  //Състояния за филтри и лимити
  const [selectedUser, setSelectedUser] = useState('all');
  const [leftSortOrder, setLeftSortOrder] = useState('asc');
  const [rightSortOrder, setRightSortOrder] = useState('asc');
  const [visibleCount, setVisibleCount] = useState(10); // За Load More

  useEffect(() => {
    //Вземаме едновременно задачите и потребителите
    Promise.all([
      fetch('https://jsonplaceholder.typicode.com/todos').then(res => res.json()),
      fetch('https://jsonplaceholder.typicode.com/users').then(res => res.json())
    ]).then(([todosData, usersData]) => {
      setTodos(todosData);
      setUsers(usersData);
      setLoading(false);
    });
  }, []);

  const moveTodo = (id) => {
    setTodos(prev => prev.map(todo => {
      if (todo.id === id) {
        const isCompleting = !todo.completed;
        return { 
          ...todo, 
          completed: isCompleting,
          completedAt: isCompleting ? new Date() : null 
        };
      }
      return todo;
    }));
  };

  //Помощна функция за намиране на име по ID
  const getUserName = (id) => {
    const user = users.find(u => u.id === id);
    return user ? user.name : `User ${id}`;
  };
  const userFiltered = todos.filter(t => 
    selectedUser === 'all' ? true : t.userId === parseInt(selectedUser)
  );

  const uncompletedList = userFiltered
    .filter(t => !t.completed)
    .sort((a, b) => leftSortOrder === 'asc' ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title))
    .slice(0, visibleCount); //Ограничаваме бройката за Load More

    const completedList = userFiltered
  .filter(t => t.completed)
  .sort((a, b) => {
    if (!a.completedAt) return 1;
    if (!b.completedAt) return -1;
    const dateA = new Date(a.completedAt).getTime();
    const dateB = new Date(b.completedAt).getTime();

    return rightSortOrder === 'asc' 
      ? dateA - dateB   //От най-стари към най-нови
      : dateB - dateA;  //От най-нови към най-стари
  });

  if (loading) return <div className="loader">Зареждане на приложението...</div>;

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="main-title">Todo App Project</h1>
        
        <div className="filter-group">
          <label>Filter by Username: </label>
          <select value={selectedUser} onChange={(e) => {
            setSelectedUser(e.target.value);
            setVisibleCount(8); //Рестартираме брояча при смяна на филтъра
          }}>
            <option value="all">All Users</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
        </div>
      </header>

      <main className="todo-grid">
        {/*Лява страна */}
        <section className="todo-column uncompleted-section">
          <h2> Pending:</h2>
          <div className="sort-group">
            <select onChange={(e) => setLeftSortOrder(e.target.value)}>
              <option value="asc"> A-Z (Asc)</option>
              <option value="desc"> Z-A (Desc)</option>
            </select>
          </div>
          
          <div className="todo-list">
            {uncompletedList.map(todo => (
              <div key={todo.id} className="todo-card animate-in">
                <p>{todo.title}</p>
                <small className="user-tag"> {getUserName(todo.userId)}</small>
                <button className="complete-btn" onClick={() => moveTodo(todo.id)}>Complete</button>
              </div>
            ))}
          </div>
          
          {userFiltered.filter(t => !t.completed).length > visibleCount && (
            <button className="load-more" onClick={() => setVisibleCount(prev => prev + 10)}>
              Load More...
            </button>
          )}
        </section>

        {/* Дясна страна */}
        <section className="todo-column completed-section">
          <h2> Complete:</h2>
          <div className="sort-group">
          <select value={rightSortOrder} onChange={(e) => setRightSortOrder(e.target.value)}>
            <option value="asc">Date (Oldest)</option>
            <option value="desc">Date (Newest)</option>
          </select>
          </div>

          <div className="todo-list">
            {completedList.map(todo => (
              <div key={todo.id} className="todo-card completed animate-in">
                <p>{todo.title}</p>
                {todo.completedAt ? (
                  <span className="date-label" style={{ fontSize: '0.8rem', color: '#666', display: 'block', marginBottom: '8px' }}>
                    Done on: {new Date(todo.completedAt).toLocaleDateString()} at {new Date(todo.completedAt).toLocaleTimeString()}
                  </span>
                ) : (
                  <span className="date-label"> Already completed</span>
                )}
                {todo.completedAt && (
                  <span className="date-label">Done: {todo.completedAt.toLocaleTimeString()}</span>
                )}
                <button className="uncomplete-btn" onClick={() => moveTodo(todo.id)}>Undo</button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}