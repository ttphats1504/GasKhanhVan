import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/db';

interface OrderAttributes {
  id: number;
  customer_name: string;
  phone: string;
  address: string;
  total_amount: number;
  items: string; // JSON string
  status: 'pending' | 'confirmed' | 'shipping' | 'completed' | 'cancelled';
  created_at?: Date;
}

type OrderCreationAttributes = Optional<OrderAttributes, 'id' | 'status' | 'created_at'>;

class Order
  extends Model<OrderAttributes, OrderCreationAttributes>
  implements OrderAttributes
{
  public id!: number;
  public customer_name!: string;
  public phone!: string;
  public address!: string;
  public total_amount!: number;
  public items!: string;
  public status!: 'pending' | 'confirmed' | 'shipping' | 'completed' | 'cancelled';
  public readonly created_at!: Date;
}

Order.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    customer_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    total_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    items: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'confirmed', 'shipping', 'completed', 'cancelled'),
      defaultValue: 'pending',
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'orders',
    timestamps: false,
  }
);

export default Order;

