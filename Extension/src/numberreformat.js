function wholeNumberToWords(input) {

  let numStr = input.replace(/,/g, '');
  if (!/^[+-]?\d+(\.\d+)?$/.test(numStr)) return input;

  let [intPart, decimalPart] = numStr.split('.');

  // Return small numbers immediately
  if (intPart.length <= 3) {
      return decimalPart ? intPart + '.' + decimalPart : intPart;
  }

  // Define scale names
  const scales = [
      '', 'thousand', 'million', 'billion', 'trillion', 'quadrillion',
      'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion',
      'decillion', 'undecillion', 'duodecillion', 'tredecillion', 'quattuordecillion',
      'quindecillion', 'sexdecillion', 'septendecillion', 'octodecillion', 'novemdecillion',
      'vigintillion', 'unvigintillion', 'duovigintillion', 'trevigintillion', 'quattuorvigintillion',
      'quinvigintillion', 'sexvigintillion', 'septenvigintillion', 'octovigintillion', 'novemvigintillion',
      'trigintillion', 'untrigintillion', 'duotrigintillion', 'tretrigintillion', 'quattuortrigintillion',
      'quintrigintillion', 'sextrigintillion', 'septentrigintillion', 'octotrigintillion', 'novemtrigintillion',
      'quadragintillion', 'quinquagintillion', 'sexagintillion', 'septuagintillion', 'octogintillion', 
      'nonagintillion', 'centillion'
  ];

  let groups = [];
  let str = intPart;
  while (str.length > 0) {
      groups.unshift(str.slice(-3));
      str = str.slice(0, -3);
  }

  let words = [];
  for (let i = 0; i < groups.length; i++) {
      let g = parseInt(groups[i], 10); // Convert to number to remove leading zeros
      let scale = scales[groups.length - 1 - i] || '';

      if (g === 0) continue;

      words.push(g + (scale ? ' ' + scale : ''));
  }

  // Join the scale parts together
  let result = words.join(' ').trim();

  // Attach the decimal to the end of the entire string
  return decimalPart ? result + '.' + decimalPart : result;
}

  
export function replaceNumbers(input) {

  input = wholeNumberToWords( input ) ||  input;

  // Helper function to handle numbers from 1-999
  function convertLessThanOneThousand(num) {
    const onesWithoutComma = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 
                'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 
                'seventeen', 'eighteen', 'nineteen'];
    const tensWithoutComma = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

    const ones = onesWithoutComma.map(word => word === '' ? '' : word + '');
    const tens = tensWithoutComma.map(word => word === '' ? '' : word + '');
    
    if (num === 0) {
      return '';
    } else if (num < 20) {
      return ones[num];
    } else if (num < 100) {
      return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? '-' + ones[num % 10] : '');
    } else {
      return ones[Math.floor(num / 100)] + ' hundred' + (num % 100 !== 0 ? ' ' + convertLessThanOneThousand(num % 100) : '');
    }
  }

  // Helper function to convert ordinal suffixes
  function getOrdinalWord(num) {
    const specialOrdinals = {
      1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth',
      6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth',
      11: 'eleventh', 12: 'twelfth', 13: 'thirteenth', 14: 'fourteenth', 15: 'fifteenth',
      16: 'sixteenth', 17: 'seventeenth', 18: 'eighteenth', 19: 'nineteenth', 20: 'twentieth',
      30: 'thirtieth', 40: 'fortieth', 50: 'fiftieth', 60: 'sixtieth',
      70: 'seventieth', 80: 'eightieth', 90: 'ninetieth'
    };

    if (specialOrdinals[num]) {
      return specialOrdinals[num];
    }

    // For compound numbers (e.g., 21st, 33rd), modify only the last word
    let cardinalWords = convertToWords(num);
    
    // Handle numbers ending in -ty (e.g., twenty-one -> twenty-first)
    if (num % 10 !== 0) {
      const lastNum = num % 10;
      const ordinalEnding = specialOrdinals[lastNum];
      cardinalWords = cardinalWords.replace(/one$/, 'first')
                                   .replace(/two$/, 'second')
                                   .replace(/three$/, 'third')
                                   .replace(/five$/, 'fifth')
                                   .replace(/eight$/, 'eighth')
                                   .replace(/nine$/, 'ninth')
                                   .replace(/(four|six|seven)$/, '$1th');
    } else {
      // Numbers ending in 0 (100th, 1000th)
      cardinalWords = cardinalWords.replace(/twenty$/, 'twentieth')
                                   .replace(/thirty$/, 'thirtieth')
                                   .replace(/forty$/, 'fortieth')
                                   .replace(/fifty$/, 'fiftieth')
                                   .replace(/sixty$/, 'sixtieth')
                                   .replace(/seventy$/, 'seventieth')
                                   .replace(/eighty$/, 'eightieth')
                                   .replace(/ninety$/, 'ninetieth')
                                   .replace(/hundred$/, 'hundredth')
                                   .replace(/thousand$/, 'thousandth')
                                   .replace(/million$/, 'millionth')
                                   .replace(/billion$/, 'billionth')
                                   .replace(/trillion$/, 'trillionth')
                                   .replace(/quadrillion$/, 'quadrillionth')
                                   .replace(/quintillion$/, 'quintillionth');
    }

    return cardinalWords;
  }

  // Helper function to convert number strings with any formatting
  function convertNumberString(numStr) {
    const originalStr = numStr;
    
    // Remove all commas
    numStr = numStr.replace(/,/g, '');
    
    // Check if the entire string is just zeros (0, 00, 000, 0000, etc.)
    if (/^0+$/.test(numStr)) {
      const zeroCount = numStr.length;
      const zeros = [];
      for (let i = 0; i < zeroCount; i++) {
        zeros.push('zero');
      }
      return zeros.join(' ');
    }
    
    // Split by decimal points - keep the separators
    const parts = numStr.split('.');
    
    let result = '';
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      
      // If it's the first part and not empty, convert as a number
      if (i === 0 && part !== '') {
        const mainNum = parseFloat(part);
        if (!isNaN(mainNum)) {
          result += convertToWords(mainNum);
        } else if (part !== '') {
          // If can't parse but not empty, just return original
          return originalStr;
        }
      } 
      // For subsequent parts or if first part is empty, read digits individually
      else if (part !== '' || (i > 0 && i < parts.length - 1)) {
        // Add "point" before this section
        if (result !== '' || i > 0) {
          result += ' point';
        } else {
          result += 'point';
        }
        
        // Read each digit in the part
        if (part !== '') {
          for (let j = 0; j < part.length; j++) {
            const char = part[j];
            if (/\d/.test(char)) {
              const digit = parseInt(char);
              result += ' ' + ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][digit];
            }
          }
        }
      }
    }
    
    return result.trim();
  }

  // Main conversion function with support up to 10^20
  function convertToWords(num) {
    let originalNum = num;
    if (typeof num === 'string') {
      num = num.replace(/,/g, '');
      num = parseFloat(num);
    }

    if (isNaN(num)) {
      return String(originalNum);
    }

    if (num === 0) {
      if (typeof originalNum === 'string' && (originalNum.match(/0/g) || []).length > 1) {
        return originalNum;
      }
      return 'zero,';
    }

    const isNegative = num < 0;
    num = Math.abs(num);

    let integerPart = Math.floor(num);
    const decimalPart = num - integerPart;

    let result = '';
    let hasPrevious = false;

    // Extended scale: quintillion (10^18), quadrillion (10^15), trillion (10^12), etc.
    const scales = [
      { value: 1000000000000000000, name: 'quintillion' },  // 10^18
      { value: 1000000000000000, name: 'quadrillion' },     // 10^15
      { value: 1000000000000, name: 'trillion' },           // 10^12
      { value: 1000000000, name: 'billion' },               // 10^9
      { value: 1000000, name: 'million' },                  // 10^6
      { value: 1000, name: 'thousand' }                     // 10^3
    ];

    for (const scale of scales) {
      const scaleAmount = Math.floor(integerPart / scale.value);
      if (scaleAmount > 0) {
        result += convertLessThanOneThousand(scaleAmount) + ' ' + scale.name + ', ';
        hasPrevious = true;
      }
      integerPart = integerPart % scale.value;
    }

    // Handle remaining part (less than 1000)
    const remainder = integerPart;
    if (remainder > 0 || (num < 1 && num > 0)) {

      result += convertLessThanOneThousand(remainder); // US style

      // British style
      // if (hasPrevious && remainder < 100) {
      //   result = result.trim() + ' and ' + convertLessThanOneThousand(remainder);
      // } else {
      //   result += convertLessThanOneThousand(remainder);
      // }
    } else if (hasPrevious) {
      result = result.slice(0, -2);
    }

    // Handle decimal part
    if (decimalPart > 0) {
      let decimalStr;
      if (typeof originalNum === 'string' && originalNum.includes('.')) {
        decimalStr = originalNum.split('.')[1];
      } else {
        const decimalDigits = decimalPart.toString().split('.')[1]?.length || 0;
        decimalStr = decimalPart.toFixed(decimalDigits).split('.')[1];
      }
      
      result += ' point';
      
      for (let i = 0; i < decimalStr.length; i++) {
        const digit = parseInt(decimalStr[i]);
        result += ' ' + ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][digit];
      }
    }

    if (isNegative) {
      result = 'negative ' + result;
    }

    return result.replace(/,$/, '').trim();
  }

  // Check if input is a pure number string (only digits, commas, decimal point, negative sign)
  if (typeof input === 'string') {
    const trimmedInput = input.trim();
    
    // Check for ordinal suffixes (st, nd, rd, th)
    // Only process as ordinal if there are NO decimal points in the number part
    const ordinalMatch = trimmedInput.match(/^(-?[\d,]+)(st|nd|rd|th)$/i);
    if (ordinalMatch) {
      const numPart = ordinalMatch[1];
      const num = parseFloat(numPart.replace(/,/g, ''));
      if (!isNaN(num)) {
        return getOrdinalWord(num);
      }
    }

    // Check if it's a pure number (only contains digits, commas, dots, minus)
    // Accept any combination of digits, commas, and periods
    if (/^-?[\d,\.]+$/.test(trimmedInput) && /\d/.test(trimmedInput)) {
      return convertNumberString(trimmedInput);
    }

    // Check for mixed alphanumeric strings
    if (/\d/.test(trimmedInput)) {
      // Split into segments of consecutive digits and letters
      const segments = trimmedInput.split(/([\d,\.]+[a-zA-Z]*)/);

      return segments.map((segment) => {
        if (!segment) return '';

        const match = segment.match(/^([\d,\.]+)([a-zA-Z]*)$/);
        if (match) {
          const numberPart = match[1];
          const suffix = match[2] || '';

          const word = convertNumberString(numberPart);

          // Attach 's' directly if it's a single trailing 's'
          if (suffix === 's') return word + 's';

          // Otherwise, separate with a space
          return suffix ? word + ' ' + suffix : word;
        }
        
        return segment;
      })
      .filter(segment => segment !== '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    }
  }

  // If input is a number type, convert it
  if (typeof input === 'number') {
    return convertToWords(input);
  }

  // Return as-is if no processing needed
  return input;
}


export function romanToInt(roman) {
  const romanMap = {
      'I': 1,
      'V': 5,
      'X': 10,
      'L': 50,
      'C': 100,
      'D': 500,
      'M': 1000
  };

  let total = 0;
  let prevValue = 0;

  // Loop through each character of the Roman numeral from right to left
  for (let i = roman.length - 1; i >= 0; i--) {
      const currentValue = romanMap[roman[i]];

      // If the current value is less than the previous one, subtract it; otherwise, add it
      if (currentValue < prevValue) {
          total -= currentValue;
      } else {
          total += currentValue;
      }

      prevValue = currentValue;
  }

  if( total == 0 ){
    return "";
  }

  return total;
}


function numberToWords(num) {
  const belowTwenty = [
    'Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 
    'Seventeen', 'Eighteen', 'Nineteen'
  ];
  
  const tens = [
    '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
  ];

  if (num < 20) return belowTwenty[num];
  if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? ' ' + belowTwenty[num % 10] : '');
  if (num < 1000) return belowTwenty[Math.floor(num / 100)] + ' Hundred,' + (num % 100 !== 0 ? ' ' + numberToWords(num % 100) : '');
  return '';
}
