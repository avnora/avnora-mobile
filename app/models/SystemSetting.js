import { Model } from '../../core/Models.js';
export class SystemSetting extends Model { static table() { return 'system_settings'; } static fillable = ['key_name', 'key_value']; }
export default SystemSetting;
