const userService = require('./user.service');

const getMe = async (req, res) => {
    const userId = req.user.id;
    const result = await userService.getCurrentUser(userId);
    res.status(200).json({
        message: 'Current User Fetched',
        data: result
    });
}

const signup = async (req, res) => {
    const {username, email, password} = req.body;
    
    const result = await userService.signUpUser(username, email, password);
    res.status(201).json({
        message: 'Sign Up success',
        data: result
    });
}

const login = async (req, res) => {
    const {email, password} = req.body;

    const result = await userService.loginUser(email, password);

    res.status(200).json({
        message: "LogIn successfull",
        data: {
            token: result.token,
            user: result.user
        }
    });
};

module.exports = {
    getMe,
    signup,
    login
}