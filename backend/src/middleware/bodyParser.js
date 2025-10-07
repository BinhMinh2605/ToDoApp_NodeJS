const express = require('express');
const compression = require('compression');

// Body parsing middleware setup
const setupBodyParser = (app) => {
    // Compression middleware
    app.use(compression({
        level: 6,
        threshold: 1024,
        filter: (req, res) => {
            if (req.headers['x-no-compression']) {
                return false;
            }
            return compression.filter(req, res);
        }
    }));

    // JSON body parser
    app.use(express.json({ 
        limit: '10mb',
        verify: (req, res, buf) => {
            req.rawBody = buf;
        }
    }));

    // URL encoded body parser
    app.use(express.urlencoded({ 
        extended: true, 
        limit: '10mb' 
    }));
};

module.exports = setupBodyParser;