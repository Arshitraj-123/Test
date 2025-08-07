// TodoApp.jsx
import React, { useState, useContext, createContext, useReducer } from 'react';
import './TodoApp.css';

// Context Setup
const TodoContext = createContext();

const initialState = {
  tasks: []
};

function todoReducer(state, action) {
  switch (action.type) {
    case 'ADD_TASK':
      return {
        ...state,
        tasks: [
          ...state.tasks,
          {
            ...action.payload,
            id: Date.now().toString(),
            createdAt: new Date()
          }
        ]
      };
    
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id
            ? { ...task, ...action.payload.updates }
            : task
        )
      };
    
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload)
      };
    
    case 'TOGGLE_COMPLETE':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload
            ? { ...task, completed: !task.completed }
            : task
        )
      };
    
    default:
      return state;
  }
}

// Context Provider
function TodoProvider({ children }) {
  const [state, dispatch] = useReducer(todoReducer, initialState);

  const addTask = (task) => {
    dispatch({ type: 'ADD_TASK', payload: task });
  };

  const updateTask = (id, updates) => {
    dispatch({ type: 'UPDATE_TASK', payload: { id, updates } });
  };

  const deleteTask = (id) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
  };

  const toggleComplete = (id) => {
    dispatch({ type: 'TOGGLE_COMPLETE', payload: id });
  };

  return (
    <TodoContext.Provider value={{ state, addTask, updateTask, deleteTask, toggleComplete }}>
      {children}
    </TodoContext.Provider>
  );
}

// Custom Hook
function useTodo() {
  const context = useContext(TodoContext);
  if (context === undefined) {
    throw new Error('useTodo must be used within a TodoProvider');
  }
  return context;
}


// Task Form Component
function TaskForm({ editingTask, onCancel }) {
  const { addTask, updateTask } = useTodo();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');

  React.useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setPriority(editingTask.priority);
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
    }
  }, [editingTask]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!title.trim()) return;

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      priority,
      completed: editingTask?.completed || false
    };

    if (editingTask) {
      updateTask(editingTask.id, taskData);
      onCancel?.();
    } else {
      addTask(taskData);
      // Reset form
      setTitle('');
      setDescription('');
      setPriority('medium');
    }
  };

  const handleCancel = () => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    onCancel?.();
  };

  return (
    <div className="task-form-container">
      <h2>{editingTask ? 'Edit Task' : 'Add New Task'}</h2>
      <form onSubmit={handleSubmit} className="task-form">
        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            className="form-input"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter task description"
            className="form-textarea"
            rows={3}
          />
        </div>

        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="form-select"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editingTask ? 'Update Task' : 'Add Task'}
          </button>
          {editingTask && (
            <button type="button" onClick={handleCancel} className="btn btn-secondary">
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

// Task Item Component
function TaskItem({ task, onEdit }) {
  const { deleteTask, toggleComplete } = useTodo();

  // FIX 2: Corrected priority class names
  const getPriorityClass = (priority) => {
    return `priority-${priority}`;
  };

  return (
    <div className={`task-item ${task.completed ? 'task-completed' : ''}`}>
      <div className="task-content">
        <div className="task-header">
          <h3 className={`task-title ${task.completed ? 'strikethrough' : ''}`}>
            {task.title}
          </h3>
          {/* FIX 2: Corrected class name application */}
          <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
            {task.priority.toUpperCase()}
          </span>
        </div>
        
        {task.description && (
          <p className={`task-description ${task.completed ? 'strikethrough' : ''}`}>
            {task.description}
          </p>
        )}
        
        <div className="task-meta">
          <small>Created: {new Date(task.createdAt).toLocaleDateString()}</small>
        </div>
      </div>

      <div className="task-actions">
        <button
          onClick={() => toggleComplete(task.id)}
          className={`btn ${task.completed ? 'btn-warning' : 'btn-success'}`}
        >
          {task.completed ? '↶ Undo' : '✓ Complete'}
        </button>
        
        {/* FIX 4: Properly disable edit button for completed tasks */}
        <button
          onClick={() => onEdit(task)}
          className="btn btn-info"
          disabled={task.completed}
        >
          ✏ Edit
        </button>
        
        <button
          onClick={() => deleteTask(task.id)}
          className="btn btn-danger"
        >
          🗑 Delete
        </button>
      </div>
    </div>
  );
}

// Main Todo List Component
function TodoList() {
  const { state } = useTodo();
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('all');

  const filteredTasks = state.tasks.filter(task => {
    switch (filter) {
      case 'active': return !task.completed;
      case 'completed': return task.completed;
      default: return true;
    }
  });

  // FIX 3: Corrected sorting logic
  const sortedTasks = filteredTasks.sort((a, b) => {
    // Sort by priority (high -> medium -> low)
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
    
    // Then sort by creation date (newest first)
    if (priorityDiff !== 0) return priorityDiff;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const handleEdit = (task) => {
    setEditingTask(task);
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
  };

  const completedCount = state.tasks.filter(task => task.completed).length;
  const totalCount = state.tasks.length;
  const activeCount = totalCount - completedCount;

  return (
    <div className="todo-app">
      <header className="app-header">
        <h1>📝 Todo List Application</h1>
        <div className="task-stats">
          <span>Total: {totalCount}</span>
          <span>Completed: {completedCount}</span>
          <span>Remaining: {activeCount}</span>
        </div>
      </header>

      <div className="app-content">
        <div className="form-section">
          <TaskForm 
            editingTask={editingTask} 
            onCancel={handleCancelEdit}
          />
        </div>

        <div className="list-section">
          <div className="list-header">
            <h2>Tasks</h2>
            <div className="filter-controls">
              <button 
                onClick={() => setFilter('all')}
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              >
                All ({totalCount})
              </button>
              <button 
                onClick={() => setFilter('active')}
                className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
              >
                Active ({activeCount})
              </button>
              <button 
                onClick={() => setFilter('completed')}
                className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
              >
                Completed ({completedCount})
              </button>
            </div>
          </div>

          <div className="tasks-container">
            {sortedTasks.length === 0 ? (
              <div className="empty-state">
                <p>
                  {filter === 'all' ? 'No tasks found. Add a task to get started!' :
                   filter === 'active' ? 'No active tasks!' :
                   'No completed tasks!'}
                </p>
              </div>
            ) : (
              sortedTasks.map(task => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onEdit={handleEdit}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Main App Component
export default function TodoApp() {
  return (
    <TodoProvider>
      <TodoList />
    </TodoProvider>
  );
}