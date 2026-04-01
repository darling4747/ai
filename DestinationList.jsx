// src/components/DestinationList.jsx
// React component to display destinations in a list/table format
// Shows all destination details with action buttons for CRUD operations

// Import React hooks
import React, { useState } from 'react';
// useState: for managing component local state

/**
 * DestinationList Component
 * 
 * Displays destinations in a formatted list/table
 * Each row represents one destination with all its details
 * Includes action buttons for edit, delete, and more menu
 */
export default function DestinationList({ 
    destinations, 
    // destinations: array of destination objects to display
    
    onEdit, 
    // onEdit: callback function when user clicks edit button
    
    onDelete, 
    // onDelete: callback function when user clicks delete button
    
    onMoreMenu,
    // onMoreMenu: callback function when user accesses more menu for a destination
    
    isLoading = false 
    // isLoading: boolean indicating if data is being fetched
}) {
    // Component props control the behavior and data display
    
    /**
     * State for handling delete confirmation
     * Prevents accidental deletion
     */
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    // deleteConfirm: stores ID of destination pending deletion
    // Set to null when no deletion is pending
    
    /**
     * Handle delete button click
     * Shows confirmation dialog before deleting
     * 
     * @param {number} id - ID of destination to delete
     */
    const handleDeleteClick = (id) => {
        // Set the ID pending deletion to show confirmation
        setDeleteConfirm(id);
    };
    
    /**
     * Confirm deletion
     * Actually calls the delete API after user confirms
     * 
     * @param {number} id - ID to delete
     */
    const confirmDelete = async (id) => {
        // Call parent's onDelete callback
        await onDelete(id);
        // await: wait for deletion to complete
        
        // Clear the delete confirmation state
        setDeleteConfirm(null);
    };
    
    /**
     * Cancel deletion
     * Clears the pending delete confirmation
     */
    const cancelDelete = () => {
        // Reset deleteConfirm to null to hide confirmation dialog
        setDeleteConfirm(null);
    };
    
    // ========================================================================
    // RENDER - JSX
    // ========================================================================
    
    // Show loading spinner if data is being fetched
    if (isLoading) {
        return <div className="loading">Loading destinations...</div>;
    }
    
    // Show message if no destinations exist
    if (!destinations || destinations.length === 0) {
        return (
            <div className="empty-state">
                {/* Empty state: when list is empty */}
                <p>No destinations found. Create one to get started!</p>
            </div>
        );
    }
    
    return (
        <div className="destinations-list">
            {/* Main container for destination list */}
            
            {/* Table header with column labels */}
            <div className="list-header">
                {/* Grid-based header for column alignment */}
                <div className="col-id">ID</div>
                <div className="col-name">Name</div>
                <div className="col-country">Country</div>
                <div className="col-cost">Cost</div>
                <div className="col-rating">Rating</div>
                <div className="col-visitors">Visitors</div>
                <div className="col-popular">Popular</div>
                <div className="col-actions">Actions</div>
                {/* These column headers show what each column contains */}
            </div>
            
            {/* Iterate through destinations array and render each one */}
            {destinations.map((destination) => (
                // map(): transforms each destination into JSX
                // Creates a new React element for each item
                
                <div key={destination.id} className="destination-item">
                    {/* key prop: helps React identify which items have changed
                        Each key must be unique (use ID, not index) */}
                    
                    {/* ROW: Display destination data in grid format */}
                    {deleteConfirm !== destination.id && (
                        // Show row unless this item is being deleted
                        <>
                            {/* Fragment: allows multiple elements without wrapper div */}
                            
                            {/* ID Column */}
                            <div className="col-id">{destination.id}</div>
                            
                            {/* Name Column */}
                            <div className="col-name">
                                <strong>{destination.name}</strong>
                                {/* <strong>: bold text for emphasis */}
                            </div>
                            
                            {/* Country Column */}
                            <div className="col-country">{destination.country}</div>
                            
                            {/* Cost Column */}
                            <div className="col-cost">
                                {destination.estimatedCost ? (
                                    // Conditional rendering: if cost exists
                                    // Use ternary operator: condition ? true : false
                                    <>${destination.estimatedCost.toFixed(2)}</>
                                    // toFixed(2): formats number to 2 decimal places
                                ) : (
                                    'N/A'
                                    // Show N/A if cost not available
                                )}
                            </div>
                            
                            {/* Rating Column */}
                            <div className="col-rating">
                                {destination.rating ? (
                                    // Show rating if exists
                                    <span className="rating-badge">
                                        {/* CSS class for styling rating badges */}
                                        {destination.rating.toFixed(1)} ⭐
                                        {/* toFixed(1): format to 1 decimal place
                                            ⭐: star emoji for visual indicator */}
                                    </span>
                                ) : (
                                    'Not rated'
                                )}
                            </div>
                            
                            {/* Visitor Count Column */}
                            <div className="col-visitors">
                                {destination.visitorCount ? (
                                    // Format large numbers with commas
                                    destination.visitorCount.toLocaleString()
                                    // toLocaleString(): adds thousands separators (1,000,000)
                                ) : (
                                    '0'
                                )}
                            </div>
                            
                            {/* Popular Flag Column */}
                            <div className="col-popular">
                                {destination.isPopular ? (
                                    // Show icon if popular
                                    <span className="popular-badge">★ Featured</span>
                                ) : (
                                    '-'
                                )}
                            </div>
                            
                            {/* Actions Column */}
                            <div className="col-actions">
                                {/* Buttons for CRUD operations */}
                                
                                <button
                                    // View/More button
                                    className="btn-more"
                                    onClick={() => onMoreMenu(destination)}
                                    // onClick: calls parent's onMoreMenu with destination object
                                    // Arrow function: () => prevents immediate execution
                                >
                                    More
                                </button>
                                
                                <button
                                    // Edit button
                                    className="btn-edit"
                                    onClick={() => onEdit(destination)}
                                    // onClick: calls parent's onEdit with destination object
                                >
                                    Edit
                                </button>
                                
                                <button
                                    // Delete button
                                    className="btn-delete"
                                    onClick={() => handleDeleteClick(destination.id)}
                                    // onClick: triggers delete confirmation
                                >
                                    Delete
                                </button>
                            </div>
                        </>
                    )}
                    
                    {/* CONFIRMATION: Show delete confirmation if this item was clicked */}
                    {deleteConfirm === destination.id && (
                        // Show confirmation dialog for this specific item
                        <div className="delete-confirmation">
                            {/* Confirmation dialog spanning full row */}
                            
                            <div className="confirmation-content">
                                <p>Are you sure you want to delete <strong>{destination.name}</strong>?</p>
                                {/* Shows destination name in confirmation message */}
                                
                                <div className="confirmation-buttons">
                                    {/* Confirmation action buttons */}
                                    
                                    <button
                                        // Confirm delete button
                                        className="btn-confirm-delete"
                                        onClick={() => confirmDelete(destination.id)}
                                        // onClick: actually delete after confirmation
                                    >
                                        Yes, Delete
                                    </button>
                                    
                                    <button
                                        // Cancel button
                                        className="btn-cancel"
                                        onClick={cancelDelete}
                                        // onClick: close confirmation without deleting
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            ))}
            {/* End of map() */}
        </div>
    );
}
