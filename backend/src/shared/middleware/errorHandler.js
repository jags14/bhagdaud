const errorHandler = (err, req, res, next) => {
    console.log(err);

    if(err.isOperational){
        return res.status(err.statusCode).json({
            message: err.message
        });
    }

    return res.status(500).json({
        message: 'internal server error'
    });
}

module.exports = errorHandler;