import * as ancient from '../../../macedon/src/scenario/chains';
import * as crusades from '../../../crusades/src/scenario/chains';
import * as sengoku from '../../../sengoku/src/scenario/chains';
import * as napoleon from '../../../napoleon/src/scenario/chains';
import * as civil from '../../../uncivil/src/scenario/chains';

export const COMMANDS: typeof ancient.COMMANDS = { ...ancient.COMMANDS, ...crusades.COMMANDS, ...sengoku.COMMANDS, ...napoleon.COMMANDS, ...civil.COMMANDS };
