import { SVGAttributes } from 'react';

/** "F" mark of FastDevWeb */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 6h15v4.5H14v4h8.5V19H14v7H9V6z" />
        </svg>
    );
}
