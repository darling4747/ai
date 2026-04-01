// src/components/MoreMenu.jsx
// More Menu modal component showing additional features and options
// Includes rate, view details, increment visitors, and other actions

import React, { useState } from 'react';

/**
 * MoreMenu Modal Component
 * 
 * Displays a modal dialog with additional features for a destination:
 * - View full details
 * - Rate destination (0-5 stars)
 * - Increment visitor count
 * - Copy destination info
 * - Share destination
 * 
 * MORE MENU is the "More Options" dropdown/menu accessible from list
 */
export default function MoreMenu({ 
    destination, 
    // destination: active destination object to show options for
    
    onClose, 
    // onClose: callback to close the modal
    
    onRate, 
    // onRate: callback when user submits a rating
    
    onIncrementVisitors,
    // onIncrementVisitors: callback to increment visitor count
    
    isLoading = false
    // isLoading: shows loading indicator while API requests are pending
}) {
    // Component props control the modal behavior
    
    // ========================================================================
    // STATE MANAGEMENT
    // ========================================================================
    
    /**
     * Rating state
     * Holds the user's rating input (0-5)
     */
    const [rating, setRating] = useState(destination?.rating || 0);
    // setRating: function to update rating value
    
    /**
     * Hover rating state
     * For displaying star rating input with hover effects
     */
    const [hoverRating, setHoverRating] = useState(0);
    // setHoverRating: updates when user hovers over stars
    
    /**
     * Tab/section state
     * Tracks which more menu section is active
     */
    const [activeTab, setActiveTab] = useState('details');
    // Tabs: 'details', 'rate', 'actions'
    // setActiveTab: switches between sections
    
    /**
     * Copy confirmation state
     * Shows "Copied!" message temporarily
     */
    const [copied, setCopied] = useState(false);
    // setCopied: true when user clicks copy button
    
    // ========================================================================
    // EVENT HANDLERS
    // ========================================================================
    
    /**
     * Handle rate submission
     * Called when user submits a rating
     * 
     * @param {number} value - Rating value (0-5)
     */
    const handleRateSubmit = async (value) => {
        // Call parent's onRate callback with rating value
        await onRate(destination.id, value);
        // await: wait for API call to complete
        
        // Update local rating state
        setRating(value);
    };
    
    /**
     * Handle increment visitors action
     * Called when user clicks "I've been here" or similar button
     */
    const handleIncrementVisitors = async () => {
        // Call parent's onIncrementVisitors callback
        await onIncrementVisitors(destination.id);
    };
    
    /**
     * Copy destination info to clipboard
     * Allows user to copy destination details to paste elsewhere
     */
    const handleCopyInfo = () => {
        // Create a text string with destination info
        const infoText = `${destination.name}, ${destination.country}\n` +
                        `Rating: ${destination.rating || 'Not rated'}⭐\n` +
                        `Cost: $${destination.estimatedCost || 'N/A'}\n` +
                        `Best Season: ${destination.bestSeason || 'N/A'}`;
        // Template literals: create multi-line string with backticks
        
        // Copy to clipboard using browser API
        navigator.clipboard.writeText(infoText);
        // navigator.clipboard.writeText(): copies text to system clipboard
        
        // Show copied confirmation
        setCopied(true);
        
        // Clear confirmation after 2 seconds
        setTimeout(() => {
            setCopied(false);
        }, 2000);
    };
    
    /**
     * Handle share action
     * Shows share options or copy share link
     */
    const handleShare = () => {
        // Check if browser supports Web Share API
        if (navigator.share) {
            // Modern browsers support native share
            navigator.share({
                // Share object with metadata
                title: destination.name,
                // title: shared content title
                
                text: `Check out ${destination.name} in ${destination.country}!`,
                // text: shared message
                
                url: window.location.href,
                // url: link to share
            }).catch(err => console.log('Share cancelled:', err));
            // catch: handles share cancellation
        } else {
            // Fallback: show share message
            alert(`Share: ${destination.name} in ${destination.country}`);
        }
    };
    
    // ========================================================================
    // RENDER - JSX
    // ========================================================================
    
    if (!destination) {
        // Don't render if no destination provided
        return null;
    }
    
    return (
        <div className="more-menu-modal">
            {/* Modal overlay for background darkening */}
            <div className="modal-overlay" onClick={onClose}>
                {/* onClick: close modal when clicking outside */}
            </div>
            
            {/* Modal content dialog */}
            <div className="modal-content">
                {/* Header section with title and close button */}
                <div className="modal-header">
                    <h2>More Options for {destination.name}</h2>
                    {/* Destination name in header */}
                    
                    <button 
                        className="close-btn" 
                        onClick={onClose}
                        // onClick: close modal when X is clicked
                    >
                        ✕
                    </button>
                </div>
                
                {/* Tab navigation */}
                <div className="modal-tabs">
                    {/* Tabs to switch between different sections */}
                    
                    <button
                        // Details tab button
                        className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
                        // Template literal: conditional className
                        // If activeTab === 'details', add 'active' class
                        
                        onClick={() => setActiveTab('details')}
                        // onClick: switch to details tab
                    >
                        Details
                    </button>
                    
                    <button
                        // Rate tab button
                        className={`tab-btn ${activeTab === 'rate' ? 'active' : ''}`}
                        onClick={() => setActiveTab('rate')}
                    >
                        Rate
                    </button>
                    
                    <button
                        // Actions tab button
                        className={`tab-btn ${activeTab === 'actions' ? 'active' : ''}`}
                        onClick={() => setActiveTab('actions')}
                    >
                        Actions
                    </button>
                </div>
                
                {/* Modal body content */}
                <div className="modal-body">
                    
                    {/* ============ DETAILS TAB ============ */}
                    {activeTab === 'details' && (
                        // Show only if details tab is active
                        <div className="tab-content details-tab">
                            
                            {/* Full description */}
                            <div className="detail-section">
                                <h3>Description</h3>
                                <p>{destination.description || 'No description available'}</p>
                            </div>
                            
                            {/* Best season to visit */}
                            <div className="detail-section">
                                <h3>Best Season</h3>
                                <p>{destination.bestSeason || 'N/A'}</p>
                            </div>
                            
                            {/* Attractions list */}
                            <div className="detail-section">
                                <h3>Attractions</h3>
                                <p>{destination.attractions || 'No attractions listed'}</p>
                            </div>
                            
                            {/* Cost information */}
                            <div className="detail-section">
                                <h3>Estimated Cost (per day)</h3>
                                <p className="cost-info">
                                    {destination.estimatedCost ? (
                                        <>
                                            ${destination.estimatedCost.toFixed(2)}
                                        </>
                                    ) : (
                                        'Not specified'
                                    )}
                                </p>
                            </div>
                            
                            {/* Statistics section */}
                            <div className="detail-section">
                                <h3>Statistics</h3>
                                <div className="stats-grid">
                                    {/* Rating stat */}
                                    <div className="stat-item">
                                        <label>Rating:</label>
                                        <span className="stat-value">
                                            {destination.rating ? (
                                                `${destination.rating.toFixed(1)} ⭐`
                                            ) : (
                                                'Not rated'
                                            )}
                                        </span>
                                    </div>
                                    
                                    {/* Visitor count stat */}
                                    <div className="stat-item">
                                        <label>Visitors:</label>
                                        <span className="stat-value">
                                            {destination.visitorCount ? (
                                                destination.visitorCount.toLocaleString()
                                            ) : (
                                                '0'
                                            )}
                                        </span>
                                    </div>
                                    
                                    {/* Popular flag stat */}
                                    <div className="stat-item">
                                        <label>Status:</label>
                                        <span className="stat-value">
                                            {destination.isPopular ? '⭐ Featured' : 'Standard'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* ============ RATE TAB ============ */}
                    {activeTab === 'rate' && (
                        // Show only if rate tab is active
                        <div className="tab-content rate-tab">
                            
                            <h3>Rate this Destination</h3>
                            
                            {/* Star rating input */}
                            <div className="star-rating">
                                {/* Create 5 stars for user to click */}
                                {[1, 2, 3, 4, 5].map((star) => (
                                    // map(): create a star button for each number 1-5
                                    <button
                                        key={star}
                                        // key: unique identifier (required in map)
                                        
                                        className={`star ${
                                            // Conditional class based on hover or selected rating
                                            star <= (hoverRating || rating) ? 'filled' : 'empty'
                                            // star <= hoverRating: filled if hovering over this star
                                            // OR star <= rating: filled if rated
                                        }`}
                                        
                                        onClick={() => handleRateSubmit(star)}
                                        // onClick: submit this rating when clicked
                                        
                                        onMouseEnter={() => setHoverRating(star)}
                                        // onMouseEnter: update hover state when mouse enters
                                        
                                        onMouseLeave={() => setHoverRating(0)}
                                        // onMouseLeave: reset hover when mouse leaves
                                    >
                                        ★
                                    </button>
                                ))}
                            </div>
                            
                            {/* Current rating display */}
                            <p className="rating-text">
                                Current rating: <strong>{rating.toFixed(1)} / 5.0</strong>
                            </p>
                            
                            {/* Loading indicator while submitting */}
                            {isLoading && <p className="loading-text">Saving rating...</p>}
                        </div>
                    )}
                    
                    {/* ============ ACTIONS TAB ============ */}
                    {activeTab === 'actions' && (
                        // Show only if actions tab is active
                        <div className="tab-content actions-tab">
                            
                            {/* "I've been here" action */}
                            <div className="action-item">
                                <h3>Visit Tracking</h3>
                                <button
                                    className="action-btn increment-btn"
                                    onClick={handleIncrementVisitors}
                                    disabled={isLoading}
                                    // disabled: prevent clicking while loading
                                >
                                    {isLoading ? 'Recording...' : '✓ I\'ve been here'}
                                </button>
                                <p className="action-desc">
                                    Mark that you've visited this destination (increments visitor count)
                                </p>
                            </div>
                            
                            {/* Copy destination info action */}
                            <div className="action-item">
                                <h3>Copy Information</h3>
                                <button
                                    className="action-btn copy-btn"
                                    onClick={handleCopyInfo}
                                >
                                    {copied ? '✓ Copied!' : '📋 Copy Details'}
                                </button>
                                <p className="action-desc">
                                    Copy destination name, country, and rating to clipboard
                                </p>
                            </div>
                            
                            {/* Share destination action */}
                            <div className="action-item">
                                <h3>Share</h3>
                                <button
                                    className="action-btn share-btn"
                                    onClick={handleShare}
                                >
                                    📤 Share Destination
                                </button>
                                <p className="action-desc">
                                    Share this destination with friends and family
                                </p>
                            </div>
                            
                            {/* Download or print info action */}
                            <div className="action-item">
                                <h3>Export</h3>
                                <button
                                    className="action-btn export-btn"
                                    onClick={() => window.print()}
                                    // window.print(): opens browser print dialog
                                >
                                    🖨️ Print Info
                                </button>
                                <p className="action-desc">
                                    Print or save as PDF for reference
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
