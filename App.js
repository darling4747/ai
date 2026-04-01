// src/App.js
// Main application component that orchestrates all CRUD operations and features
// Manages application state and routing between different views

// Import React hooks
import React, { useState, useEffect } from 'react';
// useState: for managing component state
// useEffect: for side effects (API calls when component mounts)

// Import API service
import api from './services/api';
// api: contains all backend API communication methods

// Import component modules
import DestinationForm from './components/DestinationForm';
// Form for creating/editing destinations

import DestinationList from './components/DestinationList';
// List component for displaying destinations

import MoreMenu from './components/MoreMenu';
// Modal component with additional features

// Import CSS styling
import './App.css';
// Styles for the App component

/**
 * App Component - Main Application
 * 
 * This is the root component that manages:
 * - All application state (destinations, editing, filters, etc.)
 * - API communication with backend
 * - Component coordination and data flow
 * - Navigation between different views/features
 * 
 * Features implemented:
 * - CREATE: Add new destinations
 * - READ: View all destinations or filtered list
 * - UPDATE: Edit existing destinations
 * - DELETE: Remove destinations
 * - SEARCH: Find destinations by keyword
 * - FILTER: Filter by country, rating, popular status
 * - SORT: Sort by visitor count
 * - MORE MENU: Rate, share, increment visitors
 */
function App() {
    
    // ========================================================================
    // STATE MANAGEMENT - useStateHook
    // ========================================================================
    
    /**
     * List of all destinations from database
     */
    const [destinations, setDestinations] = useState([]);
    // setDestinations: function to update destinations array
    
    /**
     * Destination currently being edited
     * null if no destination is in edit mode
     */
    const [editingDestination, setEditingDestination] = useState(null);
    // setEditingDestination: switches edit mode on/off
    
    /**
     * Destination for which the more menu is open
     * null if more menu is closed
     */
    const [moreMenuDestination, setMoreMenuDestination] = useState(null);
    // setMoreMenuDestination: controls more menu visibility
    
    /**
     * Current search/filter parameters
     */
    const [filters, setFilters] = useState({
        searchKeyword: '',
        // searchKeyword: user's search input
        
        filterCountry: '',
        // filterCountry: selected country filter
        
        filterRating: 0,
        // filterRating: minimum rating threshold
        
        showPopular: false,
        // showPopular: show only popular destinations
        
        sortBy: 'name',
        // sortBy: current sort order (name, popularity, rating)
    });
    // setFilters: update filter/search parameters
    
    /**
     * Loading state
     * Indicates if data is being fetched from backend
     */
    const [isLoading, setIsLoading] = useState(false);
    // setIsLoading: control loading spinner display
    
    /**
     * Statistics data
     * Holds aggregate statistics about destinations
     */
    const [statistics, setStatistics] = useState({
        totalDestinations: 0,
        // totalDestinations: total count in database
    });
    // setStatistics: update statistics
    
    /**
     * Error message state
     * Displays errors to user
     */
    const [errorMessage, setErrorMessage] = useState('');
    // setErrorMessage: set/clear error display
    
    /**
     * Success message state
     * Shows success notifications
     */
    const [successMessage, setSuccessMessage] = useState('');
    // setSuccessMessage: display success notifications
    
    // ========================================================================
    // SIDE EFFECTS - useEffect Hook
    // ========================================================================
    
    /**
     * Initial data load
     * Fetches all destinations when component mounts
     */
    useEffect(() => {
        // useEffect hook: runs after component renders
        // Empty dependency array [] means it runs only once on mount
        
        // Fetch data on component load
        loadDestinations();
        // Call the function to fetch destinations
        
        // Fetch statistics on component load
        loadStatistics();
        // Call the function to fetch statistics
        
    }, []);
    // Empty dependency array: effect runs only once on component mount
    // Similar to componentDidMount in class components
    
    // ========================================================================
    // DATA FETCHING FUNCTIONS
    // ========================================================================
    
    /**
     * Load all destinations from backend
     * Called on component mount and after successful create/update/delete
     */
    const loadDestinations = async () => {
        try {
            // Set loading state to show spinner
            setIsLoading(true);
            
            // Fetch destinations from API
            const data = await api.getAllDestinations();
            // api.getAllDestinations(): GET request to /api/destinations
            
            // Filter destinations based on current filters
            let filteredData = data;
            // filteredData: will hold filtered destinations
            
            // Apply search filter if keyword entered
            if (filters.searchKeyword) {
                // If user entered search term
                filteredData = filteredData.filter(dest =>
                    // filter(): keeps only destinations matching condition
                    // Checks if name or country contains search keyword (case-insensitive)
                    dest.name.toLowerCase().includes(filters.searchKeyword.toLowerCase()) ||
                    // includes(): checks if string contains substring
                    // toLowerCase(): converts to lowercase for case-insensitive matching
                    dest.country.toLowerCase().includes(filters.searchKeyword.toLowerCase())
                );
            }
            
            // Apply country filter if selected
            if (filters.filterCountry) {
                // If user selected a country filter
                filteredData = filteredData.filter(dest =>
                    // Keep only destinations in selected country
                    dest.country === filters.filterCountry
                );
            }
            
            // Apply rating filter if set
            if (filters.filterRating > 0) {
                // If rating filter is applied
                filteredData = filteredData.filter(dest =>
                    // Keep only destinations with rating >= threshold
                    dest.rating && dest.rating >= filters.filterRating
                );
            }
            
            // Filter for popular only if flag is set
            if (filters.showPopular) {
                // If showing popular only
                filteredData = filteredData.filter(dest =>
                    // Keep only popular destinations
                    dest.isPopular === true
                );
            }
            
            // Apply sorting
            filteredData.sort((a, b) => {
                // sort(): reorders array based on comparison function
                // Parameters a, b: two items being compared
                
                switch (filters.sortBy) {
                    // switch: selects case based on sortBy value
                    
                    case 'popularity':
                        // Sort by visitor count (descending)
                        return (b.visitorCount || 0) - (a.visitorCount || 0);
                        // (b - a): descending order (highest first)
                        // || 0: default to 0 if visitorCount is null
                        
                    case 'rating':
                        // Sort by rating (descending)
                        return (b.rating || 0) - (a.rating || 0);
                        
                    case 'name':
                    default:
                        // Sort alphabetically by name (ascending)
                        return a.name.localeCompare(b.name);
                        // localeCompare(): compares strings alphabetically
                        // Returns negative if a < b, positive if a > b
                }
            });
            
            // Update destinations state with filtered/sorted data
            setDestinations(filteredData);
            
            // Clear error message on success
            setErrorMessage('');
            
        } catch (error) {
            // Catch any API errors
            console.error('Error loading destinations:', error);
            // Log error to browser console for debugging
            
            // Set error message to display to user
            setErrorMessage('Failed to load destinations. Please try again.');
            
        } finally {
            // Finally block: executes regardless of success/error
            
            // Set loading state to false (hide spinner)
            setIsLoading(false);
        }
    };
    
    /**
     * Load statistics from backend
     */
    const loadStatistics = async () => {
        try {
            // Fetch statistics from API
            const stats = await api.getStatistics();
            // api.getStatistics(): GET request to /api/destinations/stats/total
            
            // Update statistics state
            setStatistics(stats);
            
        } catch (error) {
            // Silently fail for statistics (not critical)
            console.error('Error loading statistics:', error);
        }
    };
    
    // ========================================================================
    // CRUD OPERATION HANDLERS
    // ========================================================================
    
    /**
     * CREATE: Handle new destination submission
     * Called by DestinationForm when user submits the form
     * 
     * @param {Object} formData - Form data submitted by user
     */
    const handleCreateDestination = async (formData) => {
        try {
            // Send form data to backend to create destination
            await api.createDestination(formData);
            // api.createDestination(): POST request with destination data
            
            // Show success message
            setSuccessMessage('Destination created successfully!');
            
            // Reload the destinations list to include new item
            await loadDestinations();
            // loadDestinations(): refreshes the list
            
            // Clear success message after 3 seconds
            setTimeout(() => {
                setSuccessMessage('');
            }, 3000);
            
        } catch (error) {
            // Catch creation errors
            console.error('Error creating destination:', error);
            setErrorMessage('Failed to create destination. Please try again.');
        }
    };
    
    /**
     * UPDATE: Handle destination update submission
     * Called by DestinationForm when editing existing destination
     * 
     * @param {Object} formData - Updated form data
     */
    const handleUpdateDestination = async (formData) => {
        try {
            // Send update request to backend
            await api.updateDestination(editingDestination.id, formData);
            // api.updateDestination(): PUT request with destination ID and data
            
            // Show success message
            setSuccessMessage('Destination updated successfully!');
            
            // Clear edit mode
            setEditingDestination(null);
            // setEditingDestination(null): exit edit mode
            
            // Reload the destinations list
            await loadDestinations();
            
            // Clear success message after 3 seconds
            setTimeout(() => {
                setSuccessMessage('');
            }, 3000);
            
        } catch (error) {
            console.error('Error updating destination:', error);
            setErrorMessage('Failed to update destination. Please try again.');
        }
    };
    
    /**
     * DELETE: Handle destination deletion
     * Called when user confirms delete action
     * 
     * @param {number} id - ID of destination to delete
     */
    const handleDeleteDestination = async (id) => {
        try {
            // Send delete request to backend
            await api.deleteDestination(id);
            // api.deleteDestination(): DELETE request with destination ID
            
            // Show success message
            setSuccessMessage('Destination deleted successfully!');
            
            // Reload the destinations list (removed item won't appear)
            await loadDestinations();
            
            // Clear success message after 3 seconds
            setTimeout(() => {
                setSuccessMessage('');
            }, 3000);
            
        } catch (error) {
            console.error('Error deleting destination:', error);
            setErrorMessage('Failed to delete destination. Please try again.');
        }
    };
    
    /**
     * EDIT: Enter edit mode for a destination
     * Shows form with pre-filled data
     * 
     * @param {Object} destination - Destination to edit
     */
    const handleEditDestination = (destination) => {
        // Set editingDestination to enable edit mode
        setEditingDestination(destination);
        // Form component will check if editingDestination exists
        // If exists, form fills with that destination's data
        
        // Scroll to top to show form
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // window.scrollTo(): smooth scroll to specified position
    };
    
    /**
     * Cancel edit mode
     * Called when user cancels editing
     */
    const handleCancelEdit = () => {
        // Clear editing destination to exit edit mode
        setEditingDestination(null);
    };
    
    // ========================================================================
    // MORE MENU HANDLERS
    // ========================================================================
    
    /**
     * Open more menu for a destination
     * 
     * @param {Object} destination - Destination to show more menu for
     */
    const handleOpenMoreMenu = (destination) => {
        // Set moreMenuDestination to show modal
        setMoreMenuDestination(destination);
        // MoreMenu component will render if this is not null
    };
    
    /**
     * Close more menu
     */
    const handleCloseMoreMenu = () => {
        // Set moreMenuDestination to null to hide modal
        setMoreMenuDestination(null);
    };
    
    /**
     * Handle rating submission from more menu
     * 
     * @param {number} id - Destination ID
     * @param {number} rating - Rating value (1-5)
     */
    const handleRateDestination = async (id, rating) => {
        try {
            // Send rating to backend
            await api.rateDestination(id, rating);
            
            // Show success message
            setSuccessMessage(`Destination rated ${rating} stars!`);
            
            // Reload destinations to show updated rating
            await loadDestinations();
            
            // Clear success message
            setTimeout(() => {
                setSuccessMessage('');
            }, 3000);
            
        } catch (error) {
            console.error('Error rating destination:', error);
            setErrorMessage('Failed to rate destination. Please try again.');
        }
    };
    
    /**
     * Handle increment visitors action from more menu
     * 
     * @param {number} id - Destination ID
     */
    const handleIncrementVisitors = async (id) => {
        try {
            // Send increment request to backend
            await api.incrementVisitorCount(id);
            
            // Show success message
            setSuccessMessage('Thank you for visiting!');
            
            // Reload destinations to show updated visitor count
            await loadDestinations();
            
            // Clear success message
            setTimeout(() => {
                setSuccessMessage('');
            }, 3000);
            
        } catch (error) {
            console.error('Error incrementing visitors:', error);
            setErrorMessage('Failed to record visit. Please try again.');
        }
    };
    
    // ========================================================================
    // RENDER - JSX
    // ========================================================================
    
    return (
        <div className="app-container">
            {/* Main application container */}
            
            {/* Header section */}
            <header className="app-header">
                <div className="header-content">
                    <h1>🌍 Travel Destination Manager</h1>
                    {/* Application title */}
                    
                    <p>Manage, explore, and share your favorite travel destinations</p>
                    {/* Subtitle */}
                </div>
            </header>
            
            {/* Main content area */}
            <main className="app-main">
                {/* Success message display */}
                {successMessage && (
                    // Conditional rendering: show if message exists
                    <div className="alert alert-success">
                        {/* CSS class for green success styling */}
                        ✓ {successMessage}
                    </div>
                )}
                
                {/* Error message display */}
                {errorMessage && (
                    // Conditional rendering: show if error exists
                    <div className="alert alert-error">
                        {/* CSS class for red error styling */}
                        ✗ {errorMessage}
                    </div>
                )}
                
                {/* Statistics section */}
                <div className="statistics-bar">
                    <div className="stat">
                        <strong>Total Destinations:</strong>
                        <span>{statistics.totalDestinations}</span>
                        {/* Shows total count from statistics */}
                    </div>
                </div>
                
                {/* Main content grid */}
                <div className="content-grid">
                    
                    {/* Form section */}
                    <section className="section-form">
                        <h2>{editingDestination ? 'Edit Destination' : 'Add New Destination'}</h2>
                        
                        <DestinationForm
                            // Pass callbacks and data to form component
                            onSubmit={editingDestination ? handleUpdateDestination : handleCreateDestination}
                            // onSubmit: different callback based on edit mode
                            
                            initialData={editingDestination}
                            // initialData: pre-fill form if editing
                            
                            isEditing={!!editingDestination}
                            // isEditing: boolean flag (!! converts to boolean)
                        />
                        
                        {editingDestination && (
                            // Show cancel button only in edit mode
                            <button 
                                className="btn-cancel-edit"
                                onClick={handleCancelEdit}
                            >
                                Cancel Edit
                            </button>
                        )}
                    </section>
                    
                    {/* List section */}
                    <section className="section-list">
                        <h2>Destinations</h2>
                        
                        {/* Filter and search controls */}
                        <div className="filter-controls">
                            
                            {/* Search input */}
                            <input
                                type="text"
                                placeholder="🔍 Search by name or country..."
                                value={filters.searchKeyword}
                                onChange={(e) => {
                                    // Update search keyword and filter destinations
                                    setFilters({ ...filters, searchKeyword: e.target.value });
                                    // Spread operator: keeps other filters unchanged
                                }}
                            />
                            
                            {/* Country filter dropdown */}
                            <select
                                value={filters.filterCountry}
                                onChange={(e) => {
                                    // Update country filter
                                    setFilters({ ...filters, filterCountry: e.target.value });
                                }}
                            >
                                <option value="">All Countries</option>
                                {/* Default option: show all */}
                                
                                {/* Get unique countries from destinations */}
                                {[...new Set(destinations.map(d => d.country))].map(country => (
                                    // new Set(): creates unique values only
                                    // [...]: spread operator converts Set back to array
                                    // map(): creates option for each country
                                    
                                    <option key={country} value={country}>{country}</option>
                                    // key: unique identifier (required in map)
                                ))}
                            </select>
                            
                            {/* Rating filter slider */}
                            <div className="filter-rating">
                                <label>Minimum Rating: {filters.filterRating.toFixed(1)} ⭐</label>
                                {/* toFixed(1): shows 1 decimal place */}
                                
                                <input
                                    type="range"
                                    // type="range": slider input
                                    
                                    min="0"
                                    max="5"
                                    step="0.5"
                                    // step: increment by 0.5
                                    
                                    value={filters.filterRating}
                                    onChange={(e) => {
                                        // Update rating filter
                                        setFilters({ 
                                            ...filters, 
                                            filterRating: parseFloat(e.target.value)
                                            // parseFloat(): converts string to number
                                        });
                                    }}
                                />
                            </div>
                            
                            {/* Popular filter checkbox */}
                            <label className="filter-checkbox">
                                <input
                                    type="checkbox"
                                    checked={filters.showPopular}
                                    onChange={(e) => {
                                        // Update popular filter
                                        setFilters({ ...filters, showPopular: e.target.checked });
                                    }}
                                />
                                <span>⭐ Popular Only</span>
                            </label>
                            
                            {/* Sort dropdown */}
                            <select
                                value={filters.sortBy}
                                onChange={(e) => {
                                    // Update sort order
                                    setFilters({ ...filters, sortBy: e.target.value });
                                }}
                            >
                                <option value="name">Sort by Name</option>
                                <option value="popularity">Sort by Popularity</option>
                                <option value="rating">Sort by Rating</option>
                            </select>
                        </div>
                        
                        {/* Destinations list component */}
                        <DestinationList
                            // Pass data and callbacks to list component
                            destinations={destinations}
                            // destinations: array to display
                            
                            onEdit={handleEditDestination}
                            // onEdit: callback when edit button clicked
                            
                            onDelete={handleDeleteDestination}
                            // onDelete: callback when delete confirmed
                            
                            onMoreMenu={handleOpenMoreMenu}
                            // onMoreMenu: callback when more button clicked
                            
                            isLoading={isLoading}
                            // isLoading: show spinner while loading
                        />
                    </section>
                </div>
                
                {/* More menu modal */}
                {moreMenuDestination && (
                    // Conditional rendering: show only if destination is selected
                    <MoreMenu
                        // Pass data and callbacks to more menu
                        destination={moreMenuDestination}
                        // destination: destination to show options for
                        
                        onClose={handleCloseMoreMenu}
                        // onClose: callback to close modal
                        
                        onRate={handleRateDestination}
                        // onRate: callback when user rates
                        
                        onIncrementVisitors={handleIncrementVisitors}
                        // onIncrementVisitors: callback for visit tracking
                        
                        isLoading={isLoading}
                        // isLoading: show spinner in modal
                    />
                )}
            </main>
            
            {/* Footer section */}
            <footer className="app-footer">
                <p>© 2024 Travel Destination Manager | Built with React & Spring Boot</p>
            </footer>
        </div>
    );
}

// Export App component so index.js can render it
export default App;
