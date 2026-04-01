// src/services/api.js
// API service for communication between React frontend and Spring Boot backend
// Handles all HTTP requests to the backend endpoints

// ============================================================================
// API Configuration
// ============================================================================

// Base URL for all API requests
// When running in development: http://localhost:8080/api/destinations
// When running in production: /api/destinations (relative to current origin)
const API_BASE_URL = process.env.REACT_APP_API_URL || '/api/destinations';

/**
 * API Service Object
 * Contains methods for all CRUD operations and special features
 * Each method handles HTTP requests and error handling
 */
const api = {
    /**
     * CREATE: Add a new destination
     * Makes a POST request to create a new destination
     * 
     * @param {Object} destinationData - Destination details to create
     * @returns {Promise} - Promise resolving to created destination with ID
     */
    createDestination: async (destinationData) => {
        // fetch() initiates an HTTP request
        const response = await fetch(API_BASE_URL, {
            // Configuration object for the fetch request
            method: 'POST',
            // HTTP method: POST for creating new resources
            headers: {
                // HTTP headers sent with request
                'Content-Type': 'application/json',
                // Tells server we're sending JSON data
            },
            body: JSON.stringify(destinationData),
            // JSON.stringify(): converts JavaScript object to JSON string
        });
        // await: waits for HTTP response before continuing
        
        // Check if response status is successful (200-299)
        if (!response.ok) {
            // If status code indicates error, throw error
            throw new Error(`Failed to create destination: ${response.statusText}`);
            // Response.statusText contains error message (e.g., "Not Found")
        }
        
        // Parse JSON response body and return
        return await response.json();
        // response.json() parses the response body as JSON
    },
    
    /**
     * READ: Get all destinations
     * Makes a GET request to fetch all destinations from database
     * 
     * @returns {Promise} - Promise resolving to array of all destinations
     */
    getAllDestinations: async () => {
        // fetch() makes HTTP GET request (GET is default method)
        const response = await fetch(API_BASE_URL);
        
        // Verify response is successful
        if (!response.ok) {
            throw new Error(`Failed to fetch destinations: ${response.statusText}`);
        }
        
        // Parse and return the JSON array of destinations
        return await response.json();
    },
    
    /**
     * READ: Get single destination by ID
     * Makes a GET request to fetch one destination
     * 
     * @param {number} id - Destination ID to retrieve
     * @returns {Promise} - Promise resolving to single destination object
     */
    getDestinationById: async (id) => {
        // Template literal: inserts ID into URL
        // Example URL: http://localhost:8080/api/destinations/5
        const response = await fetch(`${API_BASE_URL}/${id}`);
        
        if (!response.ok) {
            throw new Error(`Failed to fetch destination: ${response.statusText}`);
        }
        
        return await response.json();
    },
    
    /**
     * UPDATE: Modify an existing destination
     * Makes a PUT request to update destination details
     * 
     * @param {number} id - ID of destination to update
     * @param {Object} updatedData - New destination details
     * @returns {Promise} - Promise resolving to updated destination
     */
    updateDestination: async (id, updatedData) => {
        // PUT request to /api/destinations/{id} with updated data
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'PUT',
            // HTTP PUT method for updating resources
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updatedData),
        });
        
        if (!response.ok) {
            throw new Error(`Failed to update destination: ${response.statusText}`);
        }
        
        return await response.json();
    },
    
    /**
     * DELETE: Remove a destination
     * Makes a DELETE request to remove destination from database
     * 
     * @param {number} id - ID of destination to delete
     * @returns {Promise} - Promise resolving when deletion is complete
     */
    deleteDestination: async (id) => {
        // DELETE request to /api/destinations/{id}
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE',
            // HTTP DELETE method for removing resources
        });
        
        if (!response.ok) {
            throw new Error(`Failed to delete destination: ${response.statusText}`);
        }
        
        // For DELETE requests, response body is usually empty
        // Return just the status/success confirmation
        return { success: true };
    },
    
    /**
     * SEARCH: Find destinations by keyword
     * Makes a GET request with search query parameter
     * 
     * @param {string} keyword - Search term to find in name or description
     * @returns {Promise} - Promise resolving to array of matching destinations
     */
    searchDestinations: async (keyword) => {
        // URL with query parameter: /search?keyword=nature
        const response = await fetch(`${API_BASE_URL}/search?keyword=${encodeURIComponent(keyword)}`);
        // encodeURIComponent(): properly encodes special characters in URL
        
        if (!response.ok) {
            throw new Error(`Failed to search destinations: ${response.statusText}`);
        }
        
        return await response.json();
    },
    
    /**
     * FILTER: Get destinations by country
     * Makes a GET request to filter by country
     * 
     * @param {string} country - Country name to filter by
     * @returns {Promise} - Promise resolving to destinations in that country
     */
    getDestinationsByCountry: async (country) => {
        // URL: /country/{country}
        const response = await fetch(`${API_BASE_URL}/country/${encodeURIComponent(country)}`);
        
        if (!response.ok) {
            throw new Error(`Failed to fetch destinations by country: ${response.statusText}`);
        }
        
        return await response.json();
    },
    
    /**
     * FILTER: Get top-rated destinations
     * Makes a GET request to fetch highly-rated destinations
     * 
     * @param {number} rating - Minimum rating threshold (default 4.0)
     * @returns {Promise} - Promise resolving to destinations with rating >= specified value
     */
    getTopRatedDestinations: async (rating = 4.0) => {
        // URL with query parameter: /top-rated?rating=4.5
        const response = await fetch(`${API_BASE_URL}/top-rated?rating=${rating}`);
        
        if (!response.ok) {
            throw new Error(`Failed to fetch top-rated destinations: ${response.statusText}`);
        }
        
        return await response.json();
    },
    
    /**
     * FILTER: Get popular destinations
     * Makes a GET request for destinations marked as popular
     * 
     * @returns {Promise} - Promise resolving to popular destinations
     */
    getPopularDestinations: async () => {
        // URL: /popular (no parameters needed)
        const response = await fetch(`${API_BASE_URL}/popular`);
        
        if (!response.ok) {
            throw new Error(`Failed to fetch popular destinations: ${response.statusText}`);
        }
        
        return await response.json();
    },
    
    /**
     * SORT: Get destinations by visitor count (popularity)
     * Makes a GET request to fetch destinations ordered by visit count
     * 
     * @returns {Promise} - Promise resolving to destinations sorted by popularity
     */
    getDestinationsByPopularity: async () => {
        // URL: /by-popularity
        const response = await fetch(`${API_BASE_URL}/by-popularity`);
        
        if (!response.ok) {
            throw new Error(`Failed to fetch destinations by popularity: ${response.statusText}`);
        }
        
        return await response.json();
    },
    
    /**
     * MORE MENU: Increment visitor count
     * Called when user views/visits a destination (tracks engagement)
     * 
     * @param {number} id - Destination ID to increment visitors for
     * @returns {Promise} - Promise resolving to success message
     */
    incrementVisitorCount: async (id) => {
        // POST request to /api/destinations/{id}/increment-visitors
        const response = await fetch(`${API_BASE_URL}/${id}/increment-visitors`, {
            method: 'POST',
            // POST is used here to indicate an action (increment)
            headers: {
                'Content-Type': 'application/json',
            },
        });
        
        if (!response.ok) {
            throw new Error(`Failed to increment visitor count: ${response.statusText}`);
        }
        
        return await response.json();
    },
    
    /**
     * MORE MENU: Rate a destination
     * Called when user submits a rating/review for a destination
     * 
     * @param {number} id - Destination ID to rate
     * @param {number} rating - Rating value (1-5 scale)
     * @returns {Promise} - Promise resolving to success message
     */
    rateDestination: async (id, rating) => {
        // PUT request to /api/destinations/{id}/rate
        const response = await fetch(`${API_BASE_URL}/${id}/rate`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ rating: rating }),
            // Send rating value in request body
        });
        
        if (!response.ok) {
            throw new Error(`Failed to rate destination: ${response.statusText}`);
        }
        
        return await response.json();
    },
    
    /**
     * MORE MENU: Get statistics/dashboard data
     * Gets aggregate statistics about all destinations
     * 
     * @returns {Promise} - Promise resolving to statistics object
     */
    getStatistics: async () => {
        // GET request to /api/destinations/stats/total
        const response = await fetch(`${API_BASE_URL}/stats/total`);
        
        if (!response.ok) {
            throw new Error(`Failed to fetch statistics: ${response.statusText}`);
        }
        
        return await response.json();
    },
};

// Export the api object so other components can use these methods
export default api;
