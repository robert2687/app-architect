
import React from 'react';
import { ICONS } from '../constants';

const Spinner: React.FC = () => {
  return (
    <div className="flex justify-center items-center">
      <div className="animate-spin text-orange-500">
        {ICONS.loader}
      </div>
    </div>
  );
};

export default Spinner;
