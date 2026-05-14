import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
    const isHR = localStorage.getItem('isHR') === 'true';
    if (!isHR) {
        return <Navigate to="/" replace />;
    }
    return children;
};

export default ProtectedRoute;
