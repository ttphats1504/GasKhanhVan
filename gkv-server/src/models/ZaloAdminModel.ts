import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/db';

interface ZaloAdminAttributes {
  id: number;
  chat_id: string; // Zalo Bot chat_id (user_id hoặc group_id)
  name?: string;   // Tên admin (optional)
  created_at?: Date;
}

type ZaloAdminCreationAttributes = Optional<ZaloAdminAttributes, 'id' | 'name' | 'created_at'>;

class ZaloAdmin
  extends Model<ZaloAdminAttributes, ZaloAdminCreationAttributes>
  implements ZaloAdminAttributes
{
  public id!: number;
  public chat_id!: string;
  public name?: string;
  public readonly created_at!: Date;
}

ZaloAdmin.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    chat_id: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'zalo_admins',
    timestamps: false,
  }
);

export default ZaloAdmin;

