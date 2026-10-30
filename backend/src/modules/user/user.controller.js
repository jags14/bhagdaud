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
            refreshToken: result.refreshToken,
            user: result.user
        }
    });
};

const logout = async (req, res) => {
    const {refreshToken} = req.body;
    const result = await userService.logout(refreshToken);

    res.status(204).json({
        message: "User logged out",
        data: result
    });
}

const refresh = async (req, res) => {
    const userId = req.userId;
    const refreshToken = req.body.refreshToken;
    console.log(`inside refresh controller, userId:`, userId)
    const {newAccessToken, newRefreshToken} = await userService.refresh(userId, refreshToken);
    res.status(200).json({
        message: 'Fetched access token',
        data: {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        }
    });
}

const forgotPassword = async (req, res) => {
    const { email } = req.body;
    const result = await userService.forgotPassword(email);
    res.status(200).json({
        message: 'Password reset link is sent to the registered email'
    });
}

const resetPassword = async (req, res) => {
    
    const {token, newPassword} = req.body;
    const result = await userService.resetPassword(token, newPassword);
    res.status(200).json({
        result
    });

}
module.exports = {
    getMe,
    signup,
    login,
    logout,
    refresh,
    forgotPassword,
    resetPassword
}