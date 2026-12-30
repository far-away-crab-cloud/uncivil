import * as ancient from '../../../macedon/src/scenario/chains';
import * as napoleon from '../../../napoleon/src/scenario/chains';
import * as civil from '../../../uncivil/src/scenario/chains';

export const COMMANDS: typeof ancient.COMMANDS = { ...ancient.COMMANDS, ...napoleon.COMMANDS, ...civil.COMMANDS };
