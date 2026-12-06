import vector0 from '../assets/logo-vector-0.svg'
import vector1 from '../assets/logo-vector-1.svg'
import vector2 from '../assets/logo-vector-2.svg'
import vector3 from '../assets/logo-vector-3.svg'
import vector4 from '../assets/logo-vector-4.svg'

export default function Logo({ className = '' }) {
  return (
    <div className={`relative aspect-[140/113] w-[140px] shrink-0 ${className}`}>
      <div className="absolute top-[4.47%] right-[26.36%] bottom-[60.56%] left-[35.8%]">
        <img src={vector0} alt="" className="absolute inset-0 size-full max-w-none" />
      </div>
      <div className="absolute top-0 right-[13.95%] bottom-[58.16%] left-[64.39%]">
        <img src={vector1} alt="" className="absolute inset-0 size-full max-w-none" />
      </div>
      <div className="absolute top-[0.98%] right-[65.18%] bottom-[57.9%] left-[13.11%]">
        <img src={vector2} alt="" className="absolute inset-0 size-full max-w-none" />
      </div>
      <div className="absolute top-[2.73%] right-[77.21%] bottom-[60.63%] left-0">
        <img src={vector3} alt="" className="absolute inset-0 size-full max-w-none" />
      </div>
      <div className="absolute top-[38.03%] right-[0.02%] bottom-[-0.01%] left-[13.34%]">
        <img src={vector4} alt="Santa Luz" className="absolute inset-0 size-full max-w-none" />
      </div>
    </div>
  )
}
