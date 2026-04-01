// src/components/DestinationForm.jsx
// React form component for creating and updating destinations
// Handles form state, validation, and submission

// Import React hooks for state and effects management
import React, { useState, useEffect } from 'react';
// useState: custom hook for managing component state
// useEffect: custom hook for side effects (API calls, etc.)

/**
 * DestinationForm Component
 * 
 * Manages the form for creating new destinations or editing existing ones
 * Props are passed from parent component to control behavior
 * 
 * Features:
 * - Form state management with useState hook
 * - Input field validation
 * - Submit handler for creating/updating destination
 * - Reset functionality after successful submission
 */
export default function DestinationForm({ onSubmit, initialData = null, isEditing = false }) {
    // Component receives props:
    // - onSubmit: callback function to handle form submission
    // - initialData: existing destination data if editing (null if creating new)
    // - isEditing: boolean flag indicating if we're editing existing destination
    
    // ========================================================================
    // STATE MANAGEMENT - useState Hook
    // ========================================================================
    
    /**
     * Form state object
     * Holds all form values as a single state variable
     * Easier to manage than individual state variables
     */
    const [formData, setFormData] = useState({
        // Initial state with empty values (for create)
        // Or pre-filled values (if editing)
        name: initialData?.name || '',
        // name: destination name - initialData?.name uses optional chaining
        // If initialData exists and has name, use it; otherwise use empty string
        
        country: initialData?.country || '',
        // country: country/region of destination
        
        description: initialData?.description || '',
        // description: detailed information about destination
        
        estimatedCost: initialData?.estimatedCost || '',
        // estimatedCost: cost per person per day
        
        bestSeason: initialData?.bestSeason || '',
        // bestSeason: best time to visit
        
        attractions: initialData?.attractions || '',
        // attractions: comma-separated list of attractions
        
        rating: initialData?.rating || '',
        // rating: user rating (1-5)
        
        visitorCount: initialData?.visitorCount || '',
        // visitorCount: number of visitors
        
        isPopular: initialData?.isPopular || false,
        // isPopular: boolean flag for featured destinations
    });
    // setFormData: function to update form state
    
    /**
     * Form validation errors state
     * Stores error messages for each field
     */
    const [errors, setErrors] = useState({});
    // setErrors: function to update validation errors
    
    /**
     * Loading state
     * Indicates if form is currently submitting data
     */
    const [isLoading, setIsLoading] = useState(false);
    // setIsLoading: function to update loading status
    
    /**
     * Success message state
     * Displays success notification after submission
     */
    const [successMessage, setSuccessMessage] = useState('');
    // setSuccessMessage: function to set/clear success message
    
    // ========================================================================
    // EVENT HANDLERS
    // ========================================================================
    
    /**
     * Handle input field changes
     * Updates form state whenever user types in input field
     * 
     * @param {Object} e - Event object from input field
     */
    const handleChange = (e) => {
        // e.target: the input element that triggered the event
        const { name, value, type, checked } = e.target;
        // Destructure from event target:
        // - name: input field name attribute
        // - value: current input value
        // - type: input type (text, checkbox, number, etc.)
        // - checked: boolean for checkbox inputs
        
        // Update formData with new value
        setFormData(prevFormData => ({
            // prevFormData: previous state object (best practice for state updates)
            ...prevFormData,
            // Spread operator (...): copies all existing properties
            [name]: type === 'checkbox' ? checked : value,
            // For checkboxes: use checked property
            // For other inputs: use value property
            // [name]: dynamic property name based on input's name attribute
        }));
        
        // Clear error for this field if it was previously invalid
        if (errors[name]) {
            // If error exists for this field
            setErrors(prevErrors => ({
                ...prevErrors,
                [name]: '',
                // Clear the error message for this field
            }));
        }
    };
    
    /**
     * Validate form data before submission
     * Performs basic validation checks
     * 
     * @returns {Object} - Object with validation errors (empty if valid)
     */
    const validateForm = () => {
        // Create empty errors object
        const newErrors = {};
        
        // Validate required fields (name and country)
        if (!formData.name.trim()) {
            // trim(): removes whitespace from both ends
            newErrors.name = 'Destination name is required';
        }
        
        if (!formData.country.trim()) {
            newErrors.country = 'Country is required';
        }
        
        // Validate numeric fields if provided
        if (formData.estimatedCost && isNaN(formData.estimatedCost)) {
            // isNaN(): checks if value is not a valid number
            newErrors.estimatedCost = 'Cost must be a valid number';
        }
        
        if (formData.rating && (isNaN(formData.rating) || formData.rating < 0 || formData.rating > 5)) {
            // Rating must be number between 0-5
            newErrors.rating = 'Rating must be between 0 and 5';
        }
        
        if (formData.visitorCount && isNaN(formData.visitorCount)) {
            newErrors.visitorCount = 'Visitor count must be a valid number';
        }
        
        return newErrors;
        // Return object with error messages (empty if all valid)
    };
    
    /**
     * Handle form submission
     * Validates form and calls onSubmit callback
     * 
     * @param {Object} e - Form submit event
     */
    const handleSubmit = async (e) => {
        // e.preventDefault(): prevents default form submission behavior (page reload)
        e.preventDefault();
        
        // Validate form before submission
        const newErrors = validateForm();
        
        // Check if there are any validation errors
        if (Object.keys(newErrors).length > 0) {
            // Object.keys(): gets array of all property names
            // .length > 0: means there is at least one error
            
            // Update error state with validation errors
            setErrors(newErrors);
            // Validation errors will be displayed next to invalid fields
            return;
            // Stop execution - don't submit form if invalid
        }
        
        // Set loading state to true (shows spinner or disables button)
        setIsLoading(true);
        
        try {
            // Call parent's onSubmit callback with form data
            await onSubmit(formData);
            // await: waits for async operation to complete
            
            // Reset form to initial empty state after successful submission
            setFormData({
                name: '',
                country: '',
                description: '',
                estimatedCost: '',
                bestSeason: '',
                attractions: '',
                rating: '',
                visitorCount: '',
                isPopular: false,
            });
            
            // Display success message
            setSuccessMessage(isEditing ? 'Destination updated successfully!' : 'Destination created successfully!');
            // Conditional message based on whether editing or creating
            
            // Clear success message after 3 seconds
            setTimeout(() => {
                // setTimeout: delays execution
                setSuccessMessage('');
            }, 3000);
            // 3000 milliseconds = 3 seconds
            
        } catch (error) {
            // error: caught when onSubmit promise rejects
            
            // Display error message in alert or state
            console.error('Form submission error:', error);
            // console.error(): logs error to browser console for debugging
            
            // Could set error state here to display error message in UI
        } finally {
            // finally: executes regardless of success or error
            
            // Set loading state back to false (hide spinner, enable button)
            setIsLoading(false);
        }
    };
    
    // ========================================================================
    // RENDER - JSX
    // ========================================================================
    
    return (
        <div className="form-container">
            {/* Form container div - parent element for form */}
            
            {/* Display success message if exists */}
            {successMessage && (
                // Conditional rendering: only show if successMessage is truthy
                <div className="success-message">
                    {successMessage}
                </div>
            )}
            
            {/* Main form element */}
            <form onSubmit={handleSubmit}>
                {/* onSubmit: called when form is submitted (via submit button) */}
                
                <h2>{isEditing ? 'Edit Destination' : 'Add New Destination'}</h2>
                {/* Conditional heading based on edit/create mode */}
                
                {/* ====== Name Input Field ====== */}
                <div className="form-group">
                    {/* Form group: wraps input and label together */}
                    
                    <label htmlFor="name">Destination Name *</label>
                    {/* htmlFor: associates label with input (improves accessibility) */}
                    
                    <input
                        // Input element for text entry
                        type="text"
                        // type="text": single-line text input
                        
                        id="name"
                        // id: must match htmlFor in label
                        
                        name="name"
                        // name: used in handleChange to update formData
                        
                        value={formData.name}
                        // value: controlled input - React controls the value
                        
                        onChange={handleChange}
                        // onChange: fired whenever user types
                        
                        placeholder="e.g., Eiffel Tower"
                        // placeholder: hint text shown when empty
                        
                        className={errors.name ? 'input-error' : ''}
                        // className: conditional CSS class if field has error
                    />
                    
                    {/* Display error message if validation failed */}
                    {errors.name && (
                        // Conditional rendering: show only if error exists
                        <span className="error-text">{errors.name}</span>
                        // Error message in red
                    )}
                </div>
                
                {/* ====== Country Input Field ====== */}
                <div className="form-group">
                    <label htmlFor="country">Country *</label>
                    <input
                        type="text"
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        placeholder="e.g., France"
                        className={errors.country ? 'input-error' : ''}
                    />
                    {errors.country && <span className="error-text">{errors.country}</span>}
                </div>
                
                {/* ====== Description Text Area ====== */}
                <div className="form-group">
                    <label htmlFor="description">Description</label>
                    <textarea
                        // textarea: multi-line text input
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Describe the destination..."
                        rows="4"
                        // rows: number of visible text lines
                    />
                </div>
                
                {/* ====== Estimated Cost Input Field ====== */}
                <div className="form-group">
                    <label htmlFor="estimatedCost">Estimated Cost (USD)</label>
                    <input
                        type="number"
                        // type="number": allows only numeric input
                        
                        id="estimatedCost"
                        name="estimatedCost"
                        value={formData.estimatedCost}
                        onChange={handleChange}
                        placeholder="e.g., 25.50"
                        step="0.01"
                        // step: increment value when clicking arrows (0.01 for cents)
                        
                        className={errors.estimatedCost ? 'input-error' : ''}
                    />
                    {errors.estimatedCost && <span className="error-text">{errors.estimatedCost}</span>}
                </div>
                
                {/* ====== Best Season Input Field ====== */}
                <div className="form-group">
                    <label htmlFor="bestSeason">Best Season</label>
                    <input
                        type="text"
                        id="bestSeason"
                        name="bestSeason"
                        value={formData.bestSeason}
                        onChange={handleChange}
                        placeholder="e.g., April to June"
                    />
                </div>
                
                {/* ====== Attractions Input Field ====== */}
                <div className="form-group">
                    <label htmlFor="attractions">Attractions (comma-separated)</label>
                    <input
                        type="text"
                        id="attractions"
                        name="attractions"
                        value={formData.attractions}
                        onChange={handleChange}
                        placeholder="e.g., Tower climbing, Museums, River walks"
                    />
                </div>
                
                {/* ====== Rating Input Field ====== */}
                <div className="form-group">
                    <label htmlFor="rating">Rating (0-5)</label>
                    <input
                        type="number"
                        id="rating"
                        name="rating"
                        value={formData.rating}
                        onChange={handleChange}
                        placeholder="e.g., 4.5"
                        min="0"
                        // min: minimum allowed value
                        
                        max="5"
                        // max: maximum allowed value
                        
                        step="0.1"
                        // step: increment by 0.1
                        
                        className={errors.rating ? 'input-error' : ''}
                    />
                    {errors.rating && <span className="error-text">{errors.rating}</span>}
                </div>
                
                {/* ====== Visitor Count Input Field ====== */}
                <div className="form-group">
                    <label htmlFor="visitorCount">Visitor Count</label>
                    <input
                        type="number"
                        id="visitorCount"
                        name="visitorCount"
                        value={formData.visitorCount}
                        onChange={handleChange}
                        placeholder="e.g., 1000000"
                        className={errors.visitorCount ? 'input-error' : ''}
                    />
                    {errors.visitorCount && <span className="error-text">{errors.visitorCount}</span>}
                </div>
                
                {/* ====== Is Popular Checkbox ====== */}
                <div className="form-group form-checkbox">
                    <label>
                        <input
                            type="checkbox"
                            // type="checkbox": boolean input
                            
                            name="isPopular"
                            checked={formData.isPopular}
                            // For checkboxes, use 'checked' instead of 'value'
                            
                            onChange={handleChange}
                        />
                        <span>Mark as Popular</span>
                        {/* Span provides label text for checkbox */}
                    </label>
                </div>
                
                {/* ====== Submit Button ====== */}
                <div className="form-actions">
                    {/* Container for form action buttons */}
                    
                    <button
                        // Submit button
                        type="submit"
                        // type="submit": submits the form when clicked
                        
                        disabled={isLoading}
                        // disabled: prevents clicking if form is submitting
                        
                        className="submit-btn"
                    >
                        {isLoading ? 'Submitting...' : (isEditing ? 'Update' : 'Create')}
                        {/* Conditional text: show "Submitting..." while loading
                            Otherwise show "Update" if editing, "Create" if adding new */}
                    </button>
                </div>
            </form>
        </div>
    );
}
