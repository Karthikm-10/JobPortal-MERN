const crypto = require("crypto");
const User = require("../models/User");
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
    },
});
// Generate password reset token
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Please provide your email address.",
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim(),
        });

        // Do not reveal whether an account exists
        if (!user) {
            return res.status(200).json({
                message:
                    "If an account exists with this email, a password reset link will be sent.",
            });
        }

        // Generate secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Hash token before storing it
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.resetPasswordToken = hashedToken;

        // Token expires in 15 minutes
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        // Frontend reset link
        const frontendURL =
            process.env.FRONTEND_URL || "http://localhost:5173";

        const resetURL = `${frontendURL}/reset-password/${resetToken}`;

        // Send password reset email
        await transporter.sendMail({
            from: `"JobPortal" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: "Reset Your JobPortal Password",
            text: `Hello ${user.name},

You requested a password reset for your JobPortal account.

Click the following link to reset your password:

${resetURL}

This link expires in 15 minutes.

If you did not request this, please ignore this email.

JobPortal Team`,
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px;">
          <h2 style="color: #2563eb;">JobPortal Password Reset</h2>

          <p>Hello ${user.name},</p>

          <p>You requested a password reset for your JobPortal account.</p>

          <p>
            Click the button below to reset your password:
          </p>

          <a
            href="${resetURL}"
            style="
              display: inline-block;
              padding: 12px 24px;
              background-color: #2563eb;
              color: white;
              text-decoration: none;
              border-radius: 6px;
            "
          >
            Reset Password
          </a>

          <p style="margin-top: 20px;">
            This link expires in <strong>15 minutes</strong>.
          </p>

          <p>
            If you did not request this, please ignore this email.
          </p>

          <p>— JobPortal Team</p>
        </div>
      `,
        });

        // Generic response for security
        res.status(200).json({
            message:
                "If an account exists with this email, a password reset link will be sent.",
        });
    } catch (error) {
        console.error("Forgot password error:", error);

        res.status(500).json({
            message: "Server error while processing password reset.",
        });
    }
};

// Reset password using token
const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                message: "Please provide a new password.",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long.",
            });
        }

        // Hash the received token
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find user with valid, non-expired token
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired password reset token.",
            });
        }

        // Hash the new password
        const bcrypt = require("bcryptjs");
        user.password = await bcrypt.hash(password, 10);

        // Clear reset token after successful reset
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        res.status(200).json({
            message: "Password reset successfully. You can now log in.",
        });
    } catch (error) {
        console.error("Reset password error:", error);

        res.status(500).json({
            message: "Server error while resetting password.",
        });
    }
};

module.exports = {
    forgotPassword,
    resetPassword,
};