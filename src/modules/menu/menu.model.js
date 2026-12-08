import mongoose from 'mongoose';

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
};

const menuSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Menu item name is required'],
      trim: true,
      minlength: [1, 'Menu item name cannot be empty'],
    },
    description: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Menu item price is required'],
      min: [0, 'Price must be greater than or equal to 0'],
    },
    category: {
      type: String,
      required: [true, 'Menu item category is required'],
      trim: true,
      minlength: [1, 'Category cannot be empty'],
    },
    imageUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (value) => value === undefined || isValidHttpUrl(value),
        message: 'Image URL must be a valid HTTP or HTTPS URL',
      },
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

menuSchema.index({ category: 1, isAvailable: 1 });

export const Menu = mongoose.model('Menu', menuSchema);
